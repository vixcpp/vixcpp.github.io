import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const date = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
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
const validMonth = (value) => /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const order = (value) => value.split('.').map(Number);

export function validateSchedule(data, catalog) {
  if (!data || data.version !== 1 || !Array.isArray(data.entries))
    throw new Error('Invalid release schedule');
  const published = new Map(catalog.releases.map((release) => [release.tag, release]));
  const seen = new Set();
  let previousMonth = '';
  let previousVersion = null;
  for (const item of data.entries) {
    if (!item || Object.keys(item).sort().join() !== 'betaTarget,candidateTarget,events,note,phase,qualification,qualificationUrl,targetWindow,type,version' ||
        !/^\d+\.\d+\.\d+$/.test(item.version) || seen.has(item.version) ||
        !['Major', 'Minor', 'Maintenance'].includes(item.type) || !validMonth(item.targetWindow) ||
        item.targetWindow <= previousMonth || !phases.has(item.phase) ||
        !Array.isArray(item.events) || !item.events.length ||
        item.events[0].phase !== 'Planned' || !date(item.events[0].date) ||
        (item.note !== null && (typeof item.note !== 'string' || !item.note.trim())) ||
        (item.events.some((event) => event?.phase === 'Postponed') && !item.note))
      throw new Error(`Invalid release schedule entry: ${item?.version}`);
    const [major, minor, patch] = order(item.version);
    if ((item.type === 'Major' && (minor !== 0 || patch !== 0)) ||
        (item.type === 'Minor' && (minor === 0 || patch !== 0)) ||
        (item.type === 'Maintenance' && patch === 0) ||
        (previousVersion && order(item.version).every((part, i) => part === previousVersion[i])) ||
        (previousVersion && (major < previousVersion[0] ||
          (major === previousVersion[0] && minor < previousVersion[1]) ||
          (major === previousVersion[0] && minor === previousVersion[1] && patch <= previousVersion[2]))))
      throw new Error(`Invalid version order or type: ${item.version}`);
    for (let i = 0; i < item.events.length; i++) {
      const event = item.events[i];
      if (!event || Object.keys(event).sort().join() !== 'date,phase' || !date(event.date) ||
          !phases.has(event.phase) ||
          (i && (event.date <= item.events[i - 1].date ||
            !next[item.events[i - 1].phase].includes(event.phase))))
        throw new Error(`Invalid phase transition: ${item.version}`);
    }
    if (item.phase !== item.events.at(-1).phase) throw new Error(`Stale phase: ${item.version}`);
    for (const target of [item.betaTarget, item.candidateTarget])
      if (target !== null && !date(target)) throw new Error(`Invalid milestone: ${item.version}`);
    if ((item.candidateTarget && !item.betaTarget) ||
        (item.betaTarget && item.candidateTarget && item.betaTarget >= item.candidateTarget) ||
        (item.betaTarget && item.betaTarget.slice(0, 7) > item.targetWindow) ||
        (item.candidateTarget && item.candidateTarget.slice(0, 7) > item.targetWindow))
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
    previousMonth = item.targetWindow;
    previousVersion = [major, minor, patch];
  }
  return data.entries.map((item) => ({ ...item,
    publishedAt: published.get(`v${item.version}`)?.published_at.slice(0, 10) || null }));
}

export async function loadSchedule(root, catalog) {
  const data = JSON.parse(await readFile(join(root, 'content/release-schedule.json'), 'utf8'));
  return validateSchedule(data, catalog);
}

export function renderSchedule(entries) {
  return `<p class="release-scroll-hint">Scroll horizontally to see every column.</p><div class="release-table-wrap" role="region" aria-label="Release windows and publication status" tabindex="0"><table class="release-table release-schedule"><thead><tr><th scope="col">Version</th><th scope="col">Type</th><th scope="col">Target window</th><th scope="col">Phase</th><th scope="col">Published</th><th scope="col">Beta target</th><th scope="col">Candidate target</th><th scope="col">Qualification</th></tr></thead><tbody>${entries.map((item) => `<tr><td>${item.phase === 'Released' ? `<a href="/releases/v${escape(item.version)}/">Vix ${escape(item.version)}</a>` : `Vix ${escape(item.version)}`}</td><td>${escape(item.type)}</td><td>${monthName(item.targetWindow)}</td><td>${escape(item.phase)}</td><td>${item.publishedAt ? `<time datetime="${item.publishedAt}">${item.publishedAt}</time>` : 'Not published'}</td><td>${item.betaTarget || 'Not set'}</td><td>${item.candidateTarget || 'Not set'}</td><td>${item.qualificationUrl ? `<a href="${escape(item.qualificationUrl)}">${escape(item.qualification)}</a>` : 'Not yet recorded'}</td></tr>`).join('')}</tbody></table></div>${entries.filter((item) => item.note).map((item) => `<p><strong>Vix ${escape(item.version)}:</strong> ${escape(item.note)}</p>`).join('')}`;
}
