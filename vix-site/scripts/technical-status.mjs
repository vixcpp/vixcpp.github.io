import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadStatuses, statusLabel } from './status-system.mjs';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const platforms = { linux: 'Linux', macos: 'macOS', windows: 'Windows', android: 'Android', wasi: 'WASI Preview 2' };
const sections = [['known-issue', 'Known issues'], ['under-investigation', 'Under investigation'], ['addressed', 'Addressed issues'], ['limitation', 'Known limitations']];
const link = (url, label) => `<a href="${escape(url)}">${escape(label)}</a>`;
const text = value => typeof value === 'string' && value.trim() && !value.includes('—');
const version = value => /^v\d+\.\d+\.\d+$/.test(value);

export async function loadTechnicalStatus(root, catalog, available) {
  const records = JSON.parse(await readFile(join(root, 'content/technical-status.json'), 'utf8'));
  const files = JSON.parse(await readFile(join(root, 'content/files-version-history.json'), 'utf8'));
  const publicHistories = JSON.parse(await readFile(join(root, 'content/public-version-histories.json'), 'utf8'));
  const coverage = JSON.parse(await readFile(join(root, 'content/version-history-coverage.json'), 'utf8'));
  const statuses = await loadStatuses(root);
  const releases = catalog.releases.filter(item => !item.prerelease && version(item.tag) && Number(item.tag.match(/^v(\d+)/)[1]) >= 3);
  if (!releases.length || !catalog.verifiedCurrent?.has(releases[0].tag)) throw new Error('Technical status requires a verified stable release');
  const published = new Set(releases.map(item => item.tag));
  const changes = new Map(coverage.releases.flatMap(item => item.changes.map(change => [change.id, change])));
  const histories = new Map(publicHistories.histories.map(item => [item.id, item.rows]));
  const ids = new Set();
  if (records.version !== 1 || !Array.isArray(records.issues) || !Array.isArray(records.limitations)) throw new Error('Invalid technical status records');
  const checkLinks = links => Array.isArray(links) && links.length && links.every(url =>
    typeof url === 'string' && url.startsWith('/') && !url.startsWith('//') && available.has(url.split('#')[0]));
  const checkScope = item => {
    if (!/^VIX-[1-9]\d*-[A-Z]\d{3}$/.test(item.id) || ids.has(item.id) || !text(item.title) || !text(item.component) ||
        !Array.isArray(item.platforms) || !item.platforms.length || new Set(item.platforms).size !== item.platforms.length ||
        !item.platforms.every(p => Object.hasOwn(platforms, p)) || !checkLinks(item.documents) ||
        Object.hasOwn(item, 'severity') ||
        (item.workaround && (!text(item.workaround) || !checkLinks([item.workaroundSource]))))
      throw new Error(`Invalid technical record: ${item.id}`);
    ids.add(item.id);
  };
  for (const item of records.issues) {
    checkScope(item);
    if (!text(item.conditions) || !text(item.impact) || !text(item.limits) || !text(item.platformScope) ||
        !Array.isArray(item.states) || !item.states.length ||
        item.states.some(state => !published.has(state.version) || !['known-issue', 'addressed', 'under-investigation'].includes(state.status)) ||
        new Set(item.states.map(state => state.version)).size !== item.states.length ||
        item.states.some((state, index) => index &&
          item.states[index - 1].version.localeCompare(state.version, undefined, { numeric: true }) >= 0))
      throw new Error(`Invalid issue history: ${item.id}`);
    const correction = item.states.find(state => state.status === 'addressed');
    if ((correction?.version || undefined) !== item.correction ||
        (correction && !item.states.some(state => state.status === 'known-issue' &&
          state.version.localeCompare(correction.version, undefined, { numeric: true }) < 0)))
      throw new Error(`Invalid correction version: ${item.id}`);
    if (item.history) {
      const change = changes.get(item.coverage);
      const [kind, key, ...indices] = item.history;
      const rows = kind === 'files' ? files.operations[key] : histories.get(key);
      if (!change || !rows || indices.length !== item.states.length ||
          !text(item.observedSummary) || !text(item.addressedSummary) ||
          !item.documents.some(url => [...change.history, ...change.guides].includes(url.split('#')[0])) ||
          indices.some((index, i) => !Number.isInteger(index) || !rows[index] ||
            rows[index].release !== item.states[i].version.slice(1) || rows[index].status !== item.states[i].status))
        throw new Error(`Invalid canonical history mapping: ${item.id}`);
      item.historyRows = new Map(item.states.map((state, i) => [state.version, rows[indices[i]]]));
      if (item.evidence) {
        if (item.evidence.kind !== 'implementation-source' ||
            !/^domains\/[a-z]+\/src\/[A-Za-z0-9_.]+\.cpp$/.test(item.evidence.path))
          throw new Error(`Invalid implementation evidence: ${item.id}`);
      } else item.regression = change.regression;
    } else if (!text(item.behavior)) throw new Error(`Issue needs observable behavior: ${item.id}`);
  }
  for (const item of records.limitations) {
    checkScope(item);
    if (item.status !== 'limitation' || !text(item.impact) || !Array.isArray(item.versions) ||
        !item.versions.length || !item.versions.every(v => published.has(v))) throw new Error(`Invalid limitation: ${item.id}`);
  }
  return { records, releases, statuses, latest: releases[0].tag };
}

function classification(item) {
  return item.states ? 'Software defect' : ['VIX-3-L003', 'VIX-3-L004'].includes(item.id) ? 'Outside functional scope' : item.id === 'VIX-3-L005' ? 'Platform restriction' : 'Operational limitation';
}

function row(item, state, data) {
  const id = item.id.toLowerCase();
  const behavior = state.status === 'limitation' ? item.impact :
    state.status === 'known-issue' && item.observedSummary ? item.observedSummary :
    state.status === 'addressed' && item.addressedSummary ? item.addressedSummary :
    item.historyRows?.get(state.version)?.behavior || item.behavior;
  const search = `${item.id} ${item.title} ${item.component} ${item.documents.join(' ')} ${behavior}`.toLowerCase();
  const attrs = `data-status-row data-version="${state.version}" data-component="${escape(item.component)}" data-platforms="${item.platforms.join(' ')}" data-search="${escape(search)}"`;
  return `<tr ${attrs}><td>${link(`/docs/statuses/${id}/`, item.id)}</td><td><strong>${escape(item.title)}</strong><br><small>${escape(item.component)} · ${escape(classification(item))}</small></td>` +
    `<td>Vix ${escape(state.version.slice(1))}</td><td>${escape(item.platformScope || item.platforms.map(p => platforms[p]).join(', '))}</td>` +
    `<td>${statusLabel(data.statuses, state.status, 'behavior')}</td><td>${escape(behavior)}</td><td>${link(`/docs/statuses/${id}/`, 'Details')}</td></tr>`;
}

function detail(item, data) {
  const isIssue = Boolean(item.states);
  const field = (name, value) => `<div><dt>${escape(name)}</dt><dd>${value}</dd></div>`;
  const docs = item.documents.map((url, i) => link(url, i ? 'Related guide' : 'Public reference')).join(' · ');
  const regression = isIssue && item.regression ? item.regression.map(path => link(
    path.startsWith('modules/cli/')
      ? `https://github.com/vixcpp/cli/blob/484e4c92819ad6144dfcc9de8dbafb5b0845359a/${path.slice('modules/cli/'.length)}`
      : `https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/${path}`,
    path.split('/').at(-1))).join(', ') : '';
  const source = isIssue && item.evidence ? link(
    `https://github.com/vixcpp/vix/blob/bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c/${item.evidence.path}`,
    item.evidence.path.split('/').at(-1)) : '';
  const stateSummary = isIssue ? item.states.map(state => `${statusLabel(data.statuses, state.status, 'behavior')} in ${escape(state.version.slice(1))}`).join('; ') : '';
  const behaviors = isIssue ? item.states.map(state => field(`Vix ${state.version.slice(1)}`,
    escape(item.historyRows?.get(state.version)?.behavior || item.behavior))).join('') : '';
  return `<article class="status-record" id="${item.id.toLowerCase()}"><dl>` +
    field('Classification', escape(classification(item))) + field('Component', escape(item.component)) + field('Applies to', escape(item.platformScope || item.platforms.map(p => platforms[p]).join(', '))) +
    field('Versions', escape(isIssue ? item.states.map(s => s.version.slice(1)).join(', ') : item.versions.map(v => v.slice(1)).join(', '))) +
    (isIssue ? field('Published status', stateSummary) : '') +
    (isIssue ? field('Conditions', escape(item.conditions)) + behaviors +
      field('Practical impact', escape(item.impact)) +
      (item.workaround ? field('Documented workaround', `${escape(item.workaround)} ${link(item.workaroundSource, 'Source')}`) : '') +
      field('Remaining limits', escape(item.limits)) :
      field('Limit', escape(item.impact))) +
    field('Documentation', docs + (item.correction ? ` · ${link(`/releases/${item.correction}/`, 'Correction release')}` : '')) +
    (regression ? field('Regression source', regression) : '') +
    (source ? field('Implementation source', source) : '') + '</dl></article>';
}

export function renderTechnicalStatus(data) {
  const all = [...data.records.issues, ...data.records.limitations];
  const options = (values) => values.map(([value, label]) => `<option value="${escape(value)}">${escape(label)}</option>`).join('');
  const control = (id, label, values) => `<label>${escape(label)}<select id="${id}">${options(values)}</select></label>`;
  const controls = `<div class="status-filters" role="group" aria-label="Filter technical records">` +
    control('status-version', 'Vix version', data.releases.map(r => [r.tag, `Vix ${r.tag.slice(1)}`])) +
    control('status-component', 'Component', [['', 'All components'], ...[...new Set(all.map(x => x.component))].sort().map(x => [x, x])]) +
    control('status-platform', 'Platform', [['', 'All platforms'], ...Object.entries(platforms)]) +
    control('status-state', 'Status', [['', 'All statuses'], ...sections.map(([id, label]) => [id, data.statuses.get(id).label])]) +
    `<label>Search records<input id="status-query" type="search" placeholder="ID, API, or title"></label></div>`;
  const tables = sections.map(([state, title]) => {
    const rows = data.records.issues.flatMap(item => item.states.filter(s => s.status === state).map(s => row(item, s, data)))
      .concat(state === 'limitation' ? data.records.limitations.flatMap(item => item.versions.map(version => row(item, { version, status: state }, data))) : []);
    return `<section class="status-group" data-status-group="${state}"><h2>${title} <small class="status-count" data-status-count></small></h2>` +
      `<p class="status-empty" data-status-empty hidden>No published records match these filters.</p>` +
      `<p class="technical-scroll-hint">Scroll the table horizontally to see every column.</p>` +
      `<div class="technical-table-scroll" role="region" aria-label="${escape(title)}" tabindex="0"><table class="technical-table status-table">` +
      `<thead><tr>${['ID', 'Record', 'Version', 'Platform or configuration', 'Status', 'Observable behavior', 'Details'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead>` +
      `<tbody>${rows.join('')}</tbody></table></div></section>`;
  }).join('');
  return `<div class="status-registry" data-status-registry data-default-version="${escape(data.latest)}">${controls}` +
    `<p class="status-summary" aria-live="polite"><span data-status-total></span> published records match. This register does not guarantee that no other problems exist.</p>` +
    `<noscript><p>All published version records are listed below. Use the Version column to find your release.</p></noscript><div data-status-groups>${tables}</div>` +
    `<p>See ${link('/docs/platforms/', 'Platform Support')} for availability and qualification. These records describe known behavior; they are not severity ratings.</p></div>`;
}

export function renderTechnicalStatusPages(data) {
  return [...data.records.issues, ...data.records.limitations].map(item => ({
    route: `/docs/statuses/${item.id.toLowerCase()}/`,
    title: `${item.id}: ${item.title}`,
    description: item.impact,
    html: `<h1>${escape(item.id)}: ${escape(item.title)}</h1>` + detail(item, data) +
      `<p>${link('/docs/statuses/', 'Known issues and limitations')}</p>`,
    text: `${item.id} ${item.title} ${item.impact} ${item.limits || ''}`,
  }));
}
