import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const date = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
const phases = new Set(['Planned', 'In development', 'Alpha', 'Feature freeze',
  'Beta', 'Release Candidate', 'Released', 'Postponed']);
const next = {
  Planned: ['In development', 'Postponed'],
  'In development': ['Alpha', 'Feature freeze', 'Postponed'],
  Alpha: ['Feature freeze', 'Postponed'],
  'Feature freeze': ['Beta', 'Postponed'],
  Beta: ['Release Candidate', 'Postponed'],
  'Release Candidate': ['Released', 'Postponed'],
  Postponed: ['Planned', 'In development'],
  Released: [],
};
const monthName = (value) => new Date(`${value}-01T00:00:00Z`).toLocaleDateString('en-US',
  { timeZone: 'UTC', year: 'numeric', month: 'long' });
const validMonth = (value) => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const order = (value) => value.split('.').map(Number);
const nonemptyOrNull = (value) => value === null || (typeof value === 'string' && value.trim() !== '');

export function validateSchedule(data, catalog) {
  if (!data || data.version !== 2 || !Array.isArray(data.entries) || !Array.isArray(catalog?.releases))
    throw new Error('Invalid release schedule');
  const published = new Map(catalog.releases.map((release) => [release.tag, release]));
  const seen = new Set();
  let previousVersion = null;
  for (const item of data.entries) {
    if (!item || Object.keys(item).sort().join() !== 'betaTarget,candidateTarget,events,note,phase,qualification,qualificationUrl,scope,targetWindow,type,version' ||
        !/^\d+\.\d+\.\d+$/.test(item.version) || seen.has(item.version) ||
        !['Major', 'Minor', 'Maintenance'].includes(item.type) ||
        (item.targetWindow !== null && !validMonth(item.targetWindow)) || !phases.has(item.phase) ||
        typeof item.scope !== 'string' || !item.scope.trim() || !nonemptyOrNull(item.note) ||
        !Array.isArray(item.events) || !item.events.length ||
        item.events[0].phase !== 'Planned' || !date(item.events[0].date) ||
        (item.events.some((event) => event?.phase === 'Postponed') && !item.note))
      throw new Error(`Invalid release schedule entry: ${item?.version}`);
    const [major, minor, patch] = order(item.version);
    if ((item.type === 'Major' && (minor !== 0 || patch !== 0)) ||
        (item.type === 'Minor' && (minor === 0 || patch !== 0)) ||
        (item.type === 'Maintenance' && patch === 0) ||
        (previousVersion && (major < previousVersion[0] ||
          (major === previousVersion[0] && minor < previousVersion[1]) ||
          (major === previousVersion[0] && minor === previousVersion[1] && patch <= previousVersion[2]))))
      throw new Error(`Invalid version order or type: ${item.version}`);
    for (let i = 0; i < item.events.length; i++) {
      const event = item.events[i];
      if (!event || Object.keys(event).sort().join() !== 'date,phase' || !date(event.date) ||
          !phases.has(event.phase) ||
          (i && (event.date < item.events[i - 1].date ||
            !next[item.events[i - 1].phase].includes(event.phase))))
        throw new Error(`Invalid phase transition: ${item.version}`);
    }
    if (item.phase !== item.events.at(-1).phase) throw new Error(`Stale phase: ${item.version}`);
    for (const target of [item.betaTarget, item.candidateTarget])
      if (target !== null && !date(target)) throw new Error(`Invalid milestone: ${item.version}`);
    if ((item.betaTarget && item.candidateTarget && item.betaTarget >= item.candidateTarget) ||
        (item.targetWindow && item.betaTarget && item.betaTarget.slice(0, 7) > item.targetWindow) ||
        (item.targetWindow && item.candidateTarget && item.candidateTarget.slice(0, 7) > item.targetWindow))
      throw new Error(`Contradictory milestones: ${item.version}`);
    if (item.qualification !== null && !['Tested', 'Partially tested', 'Not verified'].includes(item.qualification))
      throw new Error(`Invalid qualification: ${item.version}`);
    if ((item.qualification === null) !== (item.qualificationUrl === null) ||
        (item.qualificationUrl !== null && !/^https:\/\/github\.com\/vixcpp\/vix\/actions\/runs\/\d+$/.test(item.qualificationUrl)))
      throw new Error(`Qualification lacks evidence: ${item.version}`);
    const release = published.get(`v${item.version}`);
    if (item.phase === 'Released') {
      if (!release || release.prerelease || !item.qualificationUrl ||
          item.events.at(-1).date !== release.published_at.slice(0, 10))
        throw new Error(`Released schedule entry lacks verified stable publication: ${item.version}`);
    } else if (release && !release.prerelease) {
      throw new Error(`Published stable release still marked ${item.phase}: ${item.version}`);
    }
    seen.add(item.version);
    previousVersion = [major, minor, patch];
  }
  return data.entries.map((item) => ({ ...item,
    publishedAt: published.get(`v${item.version}`)?.published_at.slice(0, 10) || null }));
}

export async function loadSchedule(root, catalog) {
  const data = JSON.parse(await readFile(join(root, 'content/release-schedule.json'), 'utf8'));
  return validateSchedule(data, catalog);
}

export function renderCurrentStable(catalog) {
  const release = catalog.releases.find((item) => !item.prerelease &&
    /^v\d+\.\d+\.\d+$/.test(item.tag) && Number(item.tag.slice(1).split('.')[0]) >= 3);
  if (!release) return '<p>No current-generation stable release is published.</p>';
  const published = release.published_at.slice(0, 10);
  const displayDate = new Date(`${published}T00:00:00Z`).toLocaleDateString('en-US',
    { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' });
  return `<p><strong><a href="/releases/${escape(release.tag)}/">Vix ${escape(release.tag.slice(1))}</a></strong> was published on <time datetime="${published}">${displayDate}</time>.</p>`;
}

export function renderSchedule(entries) {
  if (!entries.length) return '<p>No future version or target date has been announced.</p>';
  const rows = entries.map((item) => {
    const dates = [item.targetWindow ? `Stable target: ${monthName(item.targetWindow)}` : null,
      item.betaTarget ? `Beta: ${item.betaTarget}` : null,
      item.candidateTarget ? `Release Candidate: ${item.candidateTarget}` : null].filter(Boolean);
    const publication = item.publishedAt
      ? `<a href="/releases/v${escape(item.version)}/">Published <time datetime="${item.publishedAt}">${item.publishedAt}</time></a>${item.qualificationUrl ? `<br><a href="${escape(item.qualificationUrl)}">${escape(item.qualification)} qualification</a>` : ''}`
      : 'Not published';
    return `<tr><th scope="row">Vix ${escape(item.version)}<br><small>${escape(item.type)}</small></th><td>${escape(item.phase)}</td><td>${escape(item.scope)}</td><td>${dates.length ? dates.map(escape).join('<br>') : 'Not announced'}</td><td>${publication}</td></tr>`;
  });
  return `<p class="release-scroll-hint">Scroll horizontally to see every column.</p><div class="release-table-wrap" role="region" aria-label="Release plans and publication status" tabindex="0"><table class="release-table release-schedule"><thead><tr><th scope="col">Version</th><th scope="col">Phase</th><th scope="col">Planned scope</th><th scope="col">Announced dates</th><th scope="col">Publication</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>${entries.filter((item) => item.note).map((item) => `<p><strong>Vix ${escape(item.version)}:</strong> ${escape(item.note)}</p>`).join('')}`;
}
