import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { highestStable } from './release-versions.mjs';

const esc = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const date = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;
const month = (value) => typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const target = (value) => value === null || month(value) || date(value);
const words = (value) => value === null || typeof value === 'string' && value.trim() !== '';
const keys = (value, required, optional = []) => value && typeof value === 'object' && !Array.isArray(value) &&
  required.every((key) => Object.hasOwn(value, key)) && Object.keys(value).every((key) => required.includes(key) || optional.includes(key));
const parts = (version) => version.split('.').map(Number);
const phases = ['Planned', 'In development', 'Alpha', 'Feature freeze', 'Beta', 'Release Candidate', 'Released', 'Postponed'];
const transitions = {
  Planned: ['In development', 'Postponed', 'Planned'],
  'In development': ['Alpha', 'Feature freeze', 'Beta', 'Postponed', 'In development'],
  Alpha: ['Feature freeze', 'Beta', 'Postponed', 'Alpha'],
  'Feature freeze': ['Beta', 'Release Candidate', 'Postponed', 'Feature freeze'],
  Beta: ['Release Candidate', 'Postponed', 'Beta'],
  'Release Candidate': ['Release Candidate', 'Released', 'Postponed'],
  Postponed: ['Planned', 'In development', 'Postponed'], Released: [],
};
const frPhases = { Planned: 'Prévue', 'In development': 'En développement', Alpha: 'Alpha',
  'Feature freeze': 'Gel des fonctionnalités', Beta: 'Bêta', 'Release Candidate': 'Version candidate',
  Released: 'Publiée', Postponed: 'Reportée' };
const frTypes = { Major: 'Majeure', Minor: 'Mineure', Patch: 'Corrective' };
const formatDate = (value, locale) => new Date(`${value}T00:00:00Z`).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US',
  { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
const formatTarget = (value, locale) => value ? (month(value)
  ? new Date(`${value}-01T00:00:00Z`).toLocaleDateString(locale === 'fr' ? 'fr-FR' : 'en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' })
  : formatDate(value, locale)) : locale === 'fr' ? 'Non annoncée' : 'Not announced';
const stable = (catalog) => highestStable(catalog.releases, (_, number) => number[0] >= 3);

export function validateSchedule(data, catalog) {
  if (!keys(data, ['version', 'policy', 'entries', 'maintenanceDecisions']) || data.version !== 3 ||
      !Array.isArray(data.entries) || !Array.isArray(data.maintenanceDecisions) || !Array.isArray(catalog?.releases))
    throw new Error('Invalid release schedule');
  const policy = data.policy;
  if (!keys(policy, ['minorIntervalMonths', 'releaseWindows', 'previousSeriesConditionalMonths', 'maxMaintenanceSeries', 'longTermSupport']) ||
      policy.minorIntervalMonths !== 6 || JSON.stringify(policy.releaseWindows) !== '[6,12]' ||
      policy.previousSeriesConditionalMonths !== 4 || policy.maxMaintenanceSeries !== 2 || policy.longTermSupport !== false)
    throw new Error('Invalid approved release policy');
  const published = new Map(catalog.releases.map((release) => [release.tag, release]));
  let previousDecisionDate = null;
  const decisionState = new Map();
  for (const decision of data.maintenanceDecisions) {
    if (!keys(decision, ['series', 'date', 'status'], ['note']) || !/^\d+\.\d+$/.test(decision.series) ||
        !date(decision.date) || !['Conditional', 'Ended'].includes(decision.status) ||
        Object.hasOwn(decision, 'note') && !words(decision.note) ||
        previousDecisionDate && decision.date < previousDecisionDate ||
        decision.status === 'Ended' && decisionState.get(decision.series) !== 'Conditional' ||
        decision.status === 'Conditional' && decisionState.get(decision.series) === 'Conditional')
      throw new Error('Invalid maintenance decision history');
    const [decisionMajor, decisionMinor] = decision.series.split('.').map(Number);
    const successor = catalog.releases.filter((release) => !release.prerelease &&
      new RegExp(`^v${decisionMajor}\\.${decisionMinor + 1}\\.\\d+$`).test(release.tag));
    if (decision.status === 'Conditional' && (!successor.length ||
        decision.date < successor.reduce((a, b) => a.published_at < b.published_at ? a : b).published_at.slice(0, 10)))
      throw new Error('Conditional maintenance needs a published successor');
    previousDecisionDate = decision.date;
    decisionState.set(decision.series, decision.status);
    if ([...decisionState.values()].filter((status) => status === 'Conditional').length >= policy.maxMaintenanceSeries)
      throw new Error('Too many conditionally maintained series');
  }
  let previous = null;
  const seen = new Set();
  const entries = data.entries.map((item) => {
    if (!keys(item, ['version', 'type', 'phase', 'scope', 'targetWindow', 'betaTarget', 'candidateTarget', 'events', 'qualification', 'qualificationUrl']) ||
        !/^\d+\.\d+\.\d+$/.test(item.version) || seen.has(item.version) ||
        !['Major', 'Minor', 'Patch'].includes(item.type) || !phases.includes(item.phase) ||
        !words(item.scope) || !target(item.targetWindow) || !target(item.betaTarget) || !target(item.candidateTarget) ||
        !Array.isArray(item.events) || !item.events.length)
      throw new Error(`Invalid release schedule entry: ${item?.version}`);
    const [major, minor, patch] = parts(item.version);
    if (item.type === 'Major' && (minor || patch) || item.type === 'Minor' && (!minor || patch) ||
        item.type === 'Patch' && !patch || previous &&
        (major < previous[0] || major === previous[0] && minor < previous[1] ||
          major === previous[0] && minor === previous[1] && patch <= previous[2]))
      throw new Error(`Invalid version order or type: ${item.version}`);
    let announcedTarget;
    let announcedScope;
    let announcedBeta = null;
    let announcedCandidate = null;
    for (let index = 0; index < item.events.length; index++) {
      const event = item.events[index];
      const prior = item.events[index - 1];
      if (!keys(event, ['date', 'phase'], ['targetWindow', 'betaTarget', 'candidateTarget', 'scope', 'note']) || !date(event.date) || !phases.includes(event.phase) ||
          index === 0 && (event.phase !== 'Planned' || !Object.hasOwn(event, 'targetWindow') || !Object.hasOwn(event, 'scope')) ||
          prior && (event.date < prior.date || !transitions[prior.phase].includes(event.phase)) ||
          Object.hasOwn(event, 'targetWindow') && !target(event.targetWindow) ||
          Object.hasOwn(event, 'betaTarget') && !target(event.betaTarget) ||
          Object.hasOwn(event, 'candidateTarget') && !target(event.candidateTarget) ||
          Object.hasOwn(event, 'scope') && !words(event.scope) ||
          Object.hasOwn(event, 'note') && !words(event.note) || event.phase === 'Postponed' && !event.note ||
          prior && event.phase === prior.phase && !Object.hasOwn(event, 'targetWindow') && !Object.hasOwn(event, 'scope') && !event.note)
        throw new Error(`Invalid phase transition or decision history: ${item.version}`);
      if (Object.hasOwn(event, 'targetWindow')) announcedTarget = event.targetWindow;
      if (Object.hasOwn(event, 'scope')) announcedScope = event.scope;
      if (Object.hasOwn(event, 'betaTarget')) announcedBeta = event.betaTarget;
      if (Object.hasOwn(event, 'candidateTarget')) announcedCandidate = event.candidateTarget;
    }
    if (item.phase !== item.events.at(-1).phase || item.targetWindow !== announcedTarget || item.scope !== announcedScope ||
        item.betaTarget !== announcedBeta || item.candidateTarget !== announcedCandidate)
      throw new Error(`Stale plan: ${item.version}`);
    if (item.betaTarget && item.candidateTarget && item.betaTarget > item.candidateTarget ||
        item.targetWindow && item.betaTarget && item.betaTarget.slice(0, 7) > item.targetWindow.slice(0, 7) ||
        item.targetWindow && item.candidateTarget && item.candidateTarget.slice(0, 7) > item.targetWindow.slice(0, 7))
      throw new Error(`Contradictory milestones: ${item.version}`);
    if (item.qualification !== null && !['Tested', 'Partially tested', 'Not verified'].includes(item.qualification) ||
        (item.qualification === null) !== (item.qualificationUrl === null) ||
        item.qualificationUrl !== null && !/^https:\/\/github\.com\/vixcpp\/vix\/actions\/runs\/\d+$/.test(item.qualificationUrl))
      throw new Error(`Qualification lacks evidence: ${item.version}`);
    const release = published.get(`v${item.version}`);
    if (item.phase === 'Released') {
      if (!release || release.prerelease || !item.qualificationUrl || item.events.at(-1).date !== release.published_at?.slice(0, 10))
        throw new Error(`Released schedule entry lacks verified stable publication: ${item.version}`);
    } else if (release && !release.prerelease) throw new Error(`Published stable release still marked ${item.phase}: ${item.version}`);
    seen.add(item.version);
    previous = [major, minor, patch];
    return { ...item, publishedAt: release?.published_at?.slice(0, 10) || null };
  });
  return { policy, entries, maintenanceDecisions: data.maintenanceDecisions };
}

export async function loadSchedule(root, catalog) {
  return validateSchedule(JSON.parse(await readFile(join(root, 'content/release-schedule.json'), 'utf8')), catalog);
}

export function renderCurrentStable(catalog, locale = 'en') {
  const release = stable(catalog);
  const fr = locale === 'fr';
  if (!release) return fr ? '<p>Aucune version stable de la génération actuelle n’est publiée.</p>' : '<p>No current-generation stable release is published.</p>';
  const published = release.published_at.slice(0, 10);
  return `<p class="schedule-current"><strong>Vix ${esc(release.tag.slice(1))}</strong> · ${fr ? 'Publiée le' : 'Released'} <time datetime="${published}">${formatDate(published, locale)}</time>.</p><p><a href="/releases/${esc(release.tag)}/">${fr ? 'Notes de publication' : 'Release notes'}</a> · <a href="/downloads/">${fr ? 'Téléchargements' : 'Downloads'}</a></p>`;
}

export function renderSchedule(schedule, locale = 'en', frenchEntries = {}) {
  const entries = schedule.entries.filter((item) => item.phase !== 'Released');
  const fr = locale === 'fr';
  if (!entries.length) return fr ? '<p>Aucune prochaine version n’est annoncée.</p>' : '<p>No upcoming release has been announced.</p>';
  const rows = entries.map((item) => {
    const translation = frenchEntries[item.version];
    if (fr && (item.scope && !translation?.scope || item.events.some((event) => event.note) && !translation?.note))
      throw new Error(`Missing French release schedule text: ${item.version}`);
    const scope = item.scope ? fr ? translation.scope : item.scope : fr ? 'Périmètre fonctionnel à annoncer.' : 'Feature scope to be announced.';
    return `<tr><th scope="row">Vix ${esc(item.version)}</th><td>${fr ? frTypes[item.type] : item.type}</td><td>${fr ? frPhases[item.phase] : item.phase}</td><td>${esc(formatTarget(item.targetWindow, locale))}</td><td>${esc(scope)}</td></tr>`;
  });
  const notes = entries.filter((item) => item.events.some((event) => event.note)).map((item) =>
    `<p><strong>Vix ${esc(item.version)}:</strong> ${esc(fr ? frenchEntries[item.version].note : item.events.filter((event) => event.note).at(-1).note)}</p>`).join('');
  const milestones = entries.filter((item) => item.betaTarget || item.candidateTarget).map((item) =>
    `<p><strong>Vix ${esc(item.version)}:</strong> ${[
      item.betaTarget ? `${fr ? 'Bêta' : 'Beta'}: ${esc(formatTarget(item.betaTarget, locale))}` : null,
      item.candidateTarget ? `${fr ? 'Version candidate' : 'Release Candidate'}: ${esc(formatTarget(item.candidateTarget, locale))}` : null,
    ].filter(Boolean).join(' · ')}</p>`).join('');
  const history = entries.filter((item) => item.events.length > 1).map((item) => {
    const eventRows = item.events.map((event) => `<li><time datetime="${event.date}">${formatDate(event.date, locale)}</time> · ${fr ? frPhases[event.phase] : event.phase}${Object.hasOwn(event, 'targetWindow') ? ` · ${fr ? 'Période cible' : 'Target'}: ${esc(formatTarget(event.targetWindow, locale))}` : ''}</li>`).join('');
    return `<details class="schedule-history"><summary>Vix ${esc(item.version)} · ${fr ? 'historique de planification' : 'planning history'}</summary><ol>${eventRows}</ol></details>`;
  }).join('');
  return `<div class="release-table-wrap" role="region" aria-label="${fr ? 'Prochaines versions' : 'Upcoming releases'}" tabindex="0"><table class="release-table release-schedule"><thead><tr><th scope="col">Version</th><th scope="col">Type</th><th scope="col">${fr ? 'État' : 'Status'}</th><th scope="col">${fr ? 'Période cible' : 'Target window'}</th><th scope="col">${fr ? 'Périmètre' : 'Scope'}</th></tr></thead><tbody>${rows.join('')}</tbody></table></div>${notes}${milestones}${history}`;
}

const phaseBar = (start, span, kind, label) => `<span class="schedule-bar schedule-${kind}" style="grid-column:${start} / span ${span}">${label}</span>`;
const chartAxis = (labels, kind = 'months') => `<div class="schedule-chart-axis"><span class="schedule-chart-label"></span><div class="schedule-${kind}">${labels.map((label) => `<span>${label}</span>`).join('')}</div></div>`;
const chartRow = (label, content, kind = 'months') => `<div class="schedule-chart-row"><strong class="schedule-chart-label">${label}</strong><div class="schedule-${kind}">${content}</div></div>`;
const scrollHint = (fr) => `<p class="schedule-scroll-hint">${fr ? 'Faites défiler le graphique horizontalement pour voir la suite.' : 'Scroll the chart horizontally to see the rest.'}</p>`;

export function renderAnnualCycle(schedule, locale = 'en') {
  const fr = locale === 'fr';
  const months = Array.from({ length: 12 }, (_, index) => esc(new Date(Date.UTC(2027, index, 1)).toLocaleDateString(fr ? 'fr-FR' : 'en-US', { month: 'short', timeZone: 'UTC' })));
  const cycle = (start) => phaseBar(start, 1, 'planning', fr ? 'Plan' : 'Plan') +
    phaseBar(start + 1, 3, 'development', fr ? 'Développement' : 'Development') +
    phaseBar(start + 4, 1, 'beta', fr ? 'Gel + bêta' : 'Freeze + Beta') +
    phaseBar(start + 5, 1, 'candidate', fr ? 'Candidate' : 'RC') +
    `<span class="schedule-window" style="grid-column:${start + 5}" aria-label="${fr ? 'Fenêtre de publication stable' : 'Stable release window'}">Stable</span>`;
  if (JSON.stringify(schedule.policy.releaseWindows) !== '[6,12]') throw new Error('Unsupported release windows');
  const table = [
    [fr ? 'Janvier / juillet' : 'January / July', fr ? 'Planification' : 'Planning'],
    [fr ? 'Février–avril / août–octobre' : 'February–April / August–October', fr ? 'Développement et qualification progressive' : 'Development and progressive qualification'],
    [fr ? 'Mai / novembre' : 'May / November', fr ? 'Gel des fonctionnalités et bêta' : 'Feature freeze and Beta'],
    [fr ? 'Juin / décembre' : 'June / December', fr ? 'Version candidate, qualification finale et fenêtre stable' : 'Release Candidate, final qualification and stable window'],
    [fr ? 'Toute l’année' : 'All year', fr ? 'Versions correctives selon les besoins' : 'Patch releases as needed'],
  ];
  return `${scrollHint(fr)}<div class="schedule-chart-scroll" role="region" tabindex="0" aria-label="${fr ? 'Graphique du cycle annuel de publication' : 'Annual release cycle chart'}"><div class="schedule-chart schedule-annual">${chartAxis(months)}${chartRow(fr ? 'Cycle de juin' : 'June cycle', cycle(1))}${chartRow(fr ? 'Cycle de décembre' : 'December cycle', cycle(7))}${chartRow(fr ? 'Toute l’année' : 'All year', phaseBar(1, 12, 'patch', fr ? 'Maintenance et versions correctives' : 'Maintenance and patch releases'))}</div></div><p class="schedule-legend"><span class="schedule-key schedule-planning">${fr ? 'Planification' : 'Planning'}</span><span class="schedule-key schedule-development">${fr ? 'Développement' : 'Development'}</span><span class="schedule-key schedule-beta">${fr ? 'Gel et bêta' : 'Freeze and Beta'}</span><span class="schedule-key schedule-candidate">${fr ? 'Version candidate' : 'Release Candidate'}</span><span class="schedule-key schedule-stable">${fr ? 'Fenêtre stable' : 'Stable window'}</span></p><p class="schedule-caption">${fr ? 'Périodes cibles générales, et non progression réelle d’une version. Les correctifs peuvent être publiés toute l’année.' : 'General target windows, not the progress of a particular release. Patches may be published throughout the year.'}</p>${alternative(table, fr ? 'Lire le cycle annuel sous forme de tableau' : 'Read the annual cycle as a table', fr ? ['Période', 'Activité cible'] : ['Period', 'Target activity'])}`;
}

const alternative = (rows, title, headings) => `<details class="schedule-alternative"><summary>${title}</summary><table><thead><tr><th scope="col">${headings[0]}</th><th scope="col">${headings[1]}</th></tr></thead><tbody>${rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></details>`;

export function renderMaintenanceTimeline(schedule, catalog, locale = 'en') {
  const fr = locale === 'fr';
  const release = stable(catalog);
  if (!release) return fr ? '<p>Aucune série stable actuelle n’est publiée.</p>' : '<p>No current stable series is published.</p>';
  const [major, minor] = parts(release.tag.slice(1));
  const currentSeries = `${major}.${minor}`;
  const series = catalog.releases.filter((item) => !item.prerelease && new RegExp(`^v${major}\\.${minor}\\.\\d+$`).test(item.tag));
  const first = series.reduce((a, b) => a.published_at < b.published_at ? a : b).published_at.slice(0, 10);
  const next = schedule.entries.find((item) => item.phase !== 'Released' && item.type !== 'Patch' &&
    (parts(item.version)[0] > major || parts(item.version)[0] === major && parts(item.version)[1] > minor));
  const nextLabel = next ? `Vix ${esc(parts(next.version).slice(0, 2).join('.'))}` : fr ? 'Série suivante' : 'Next series';
  const nextTarget = next?.targetWindow ? formatTarget(next.targetWindow, locale) : fr ? 'non annoncée' : 'not announced';
  const stageLabels = [fr ? `Première publication<br><time datetime="${first}">${formatDate(first, locale)}</time>` : `First release<br><time datetime="${first}">${formatDate(first, locale)}</time>`,
    fr ? `Prochaine série stable<br><em>cible : ${esc(nextTarget)}</em>` : `Next stable series<br><em>target: ${esc(nextTarget)}</em>`,
    fr ? 'Après sa publication<br><em>durée relative</em>' : 'After its publication<br><em>relative duration</em>'];
  const main = fr ? 'Maintenance principale' : 'Primary maintenance';
  const conditional = fr ? `Jusqu’à ${schedule.policy.previousSeriesConditionalMonths} mois, sous conditions` : `Up to ${schedule.policy.previousSeriesConditionalMonths} months, conditional`;
  const current = `<span class="schedule-maintenance-main">${main}</span><span class="schedule-maintenance-projected">${fr ? 'Prévision' : 'Projected'}</span><span class="schedule-maintenance-conditional">${conditional}</span>`;
  const future = `<span class="schedule-maintenance-empty"></span><span class="schedule-maintenance-next">${fr ? 'Début prévisionnel' : 'Projected start'}</span><span class="schedule-maintenance-next">${main}</span>`;
  const earlier = catalog.releases.filter((item) => !item.prerelease && new RegExp(`^v${major}\\.${minor - 1}\\.\\d+$`).test(item.tag));
  const earlierSeries = earlier.length ? `${major}.${minor - 1}` : null;
  const previousDecision = earlierSeries ? schedule.maintenanceDecisions.filter((item) => item.series === earlierSeries).at(-1) : null;
  const historical = previousDecision ? chartRow(`Vix ${esc(earlierSeries)}<small>${fr ? 'Série précédente' : 'Previous series'}</small>`,
    `<span class="${previousDecision.status === 'Ended' ? 'schedule-maintenance-ended' : 'schedule-maintenance-conditional'}">${previousDecision.status === 'Ended' ? fr ? 'Maintenance terminée' : 'Maintenance ended' : fr ? 'Maintenance conditionnelle' : 'Conditional maintenance'} · <time datetime="${previousDecision.date}">${formatDate(previousDecision.date, locale)}</time></span><span class="schedule-maintenance-empty"></span><span class="schedule-maintenance-empty"></span>`, 'stages') : '';
  const rows = [[`Vix ${esc(currentSeries)}`, fr ? `Maintenue depuis le ${formatDate(first, locale)}. Après la publication effective d’une nouvelle série stable, une maintenance conditionnelle peut durer jusqu’à ${schedule.policy.previousSeriesConditionalMonths} mois.` : `Maintained since ${formatDate(first, locale)}. After a new stable series is actually published, conditional maintenance may last up to ${schedule.policy.previousSeriesConditionalMonths} months.`],
    [nextLabel, fr ? `Période cible : ${esc(nextTarget)}. Maintenance principale seulement après publication officielle.` : `Target window: ${esc(nextTarget)}. Primary maintenance only after official publication.`]];
  if (previousDecision) rows.push([`Vix ${esc(earlierSeries)}`, previousDecision.status === 'Ended' ?
    fr ? `Fin de maintenance annoncée le ${formatDate(previousDecision.date, locale)}.` : `Maintenance ended on ${formatDate(previousDecision.date, locale)}.` :
    fr ? `Maintenance conditionnelle annoncée le ${formatDate(previousDecision.date, locale)} ; aucune date de fin n’est déduite.` : `Conditional maintenance announced on ${formatDate(previousDecision.date, locale)}; no end date is inferred.`]);
  return `${scrollHint(fr)}<div class="schedule-chart-scroll" role="region" tabindex="0" aria-label="${fr ? 'Graphique de maintenance des séries' : 'Release maintenance timeline chart'}"><div class="schedule-chart schedule-maintenance">${chartAxis(stageLabels, 'stages')}${historical}${chartRow(`Vix ${esc(currentSeries)}<small>${fr ? 'Série actuelle' : 'Current series'}</small>`, current, 'stages')}${chartRow(`${nextLabel}<small>${fr ? 'Série suivante' : 'Next series'}</small>`, future, 'stages')}</div></div><p class="schedule-legend"><span class="schedule-key schedule-stable">${fr ? 'Date réelle et maintenance actuelle' : 'Actual date and current maintenance'}</span><span class="schedule-key schedule-projected">${fr ? 'Prévision' : 'Projected'}</span><span class="schedule-key schedule-conditional">${fr ? 'Maintenance conditionnelle possible' : 'Possible conditional maintenance'}</span></p><p class="schedule-caption">${fr ? 'Schéma chronologique non à l’échelle. La transition dépend de la publication effective de la série suivante. Aucune date de fin de prise en charge n’est déduite d’une période cible.' : 'Chronological schematic, not to scale. The transition depends on the next series actually being published. No end-of-support date is inferred from a target window.'}</p>${alternative(rows, fr ? 'Lire la maintenance sous forme de tableau' : 'Read maintenance as a table', fr ? ['Série', 'État'] : ['Series', 'Status'])}`;
}

export function renderCadence(schedule, locale = 'en') {
  const fr = locale === 'fr';
  const windows = schedule.policy.releaseWindows.map((index) => new Date(Date.UTC(2027, index - 1, 1)).toLocaleDateString(fr ? 'fr-FR' : 'en-US', { timeZone: 'UTC', month: 'long' }));
  return `<table class="schedule-cadence"><thead><tr><th scope="col">${fr ? 'Type de version' : 'Release type'}</th><th scope="col">${fr ? 'Fréquence de publication' : 'Publication cadence'}</th></tr></thead><tbody><tr><th scope="row">${fr ? 'Majeure' : 'Major'}</th><td>${fr ? 'Lorsque nécessaire' : 'When required'}</td></tr><tr><th scope="row">${fr ? 'Mineure' : 'Minor'}</th><td>${fr ? `Tous les ${schedule.policy.minorIntervalMonths} mois, avec des périodes cibles en ${windows.join(' et ')}` : `Every ${schedule.policy.minorIntervalMonths} months, targeting ${windows.join(' and ')}`}</td></tr><tr><th scope="row">${fr ? 'Corrective' : 'Patch'}</th><td>${fr ? 'Selon les besoins' : 'As needed'}</td></tr></tbody></table>`;
}
