import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { renderCurrentStable, renderSchedule, validateSchedule } from './release-schedule.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFile(join(root, path), 'utf8');
const data = JSON.parse(await read('content/release-schedule.json'));
const catalog = JSON.parse(await read('content/releases.json'));
const entries = validateSchedule(data, catalog);
assert.deepEqual(entries, []);
assert.match(renderSchedule(entries), /No future version or target date has been announced/);
const planned = {
  version: '3.1.0', type: 'Minor', scope: 'Reviewed compiler integration',
  targetWindow: null, betaTarget: null, candidateTarget: null, phase: 'Planned',
  events: [{ date: '2026-12-18', phase: 'Planned' }],
  qualification: null, qualificationUrl: null, note: null,
};
const fixture = (item = planned) => ({ version: 2, entries: [structuredClone(item)] });
assert.equal(validateSchedule(fixture(), catalog)[0].targetWindow, null);
assert.match(renderSchedule(validateSchedule(fixture(), catalog)), /Not announced/);
const dated = fixture();
dated.entries[0].targetWindow = '2027-03';
dated.entries[0].betaTarget = '2027-02-12';
dated.entries[0].candidateTarget = '2027-03-01';
assert.match(renderSchedule(validateSchedule(dated, catalog)), /Stable target: March 2027/);
const progress = fixture();
progress.entries[0].events.push(
  { date: '2026-12-19', phase: 'In development' },
  { date: '2027-01-10', phase: 'Feature freeze' },
  { date: '2027-02-01', phase: 'Beta' },
  { date: '2027-02-12', phase: 'Release Candidate' },
);
progress.entries[0].phase = 'Release Candidate';
assert.equal(validateSchedule(progress, catalog)[0].phase, 'Release Candidate');
const withAlpha = structuredClone(progress);
withAlpha.entries[0].events.splice(2, 0, { date: '2027-01-05', phase: 'Alpha' });
assert.equal(validateSchedule(withAlpha, catalog)[0].phase, 'Release Candidate');
const postponed = fixture();
postponed.entries[0].targetWindow = '2027-03';
postponed.entries[0].events.push({ date: '2026-12-19', phase: 'Postponed' });
postponed.entries[0].phase = 'Postponed';
postponed.entries[0].note = 'The previously announced window is being reviewed.';
assert.equal(validateSchedule(postponed, catalog)[0].phase, 'Postponed');
const published = structuredClone(progress);
published.entries[0].events.push({ date: '2027-03-10', phase: 'Released' });
published.entries[0].phase = 'Released';
published.entries[0].qualification = 'Tested';
published.entries[0].qualificationUrl = 'https://github.com/vixcpp/vix/actions/runs/50000000000';
const futureCatalog = { releases: [
  { tag: 'v3.1.0', published_at: '2027-03-10T12:00:00Z', prerelease: false }, ...catalog.releases] };
assert.equal(validateSchedule(published, futureCatalog)[0].publishedAt, '2027-03-10');
assert.throws(() => validateSchedule(published, catalog), /verified stable publication/);
assert.match(renderSchedule(validateSchedule(published, futureCatalog)), /href="\/releases\/v3\.1\.0\/"/);
for (const change of [
  (copy) => { copy.entries.push(structuredClone(copy.entries[0])); },
  (copy) => { copy.entries[0].targetWindow = '2027-13'; },
  (copy) => { copy.entries[0].scope = null; },
  (copy) => { copy.entries[0].betaTarget = '2027-02-30'; },
  (copy) => { copy.entries[0].phase = 'Released'; },
  (copy) => { copy.entries[0].events.push({ date: '2026-12-19', phase: 'Released' }); copy.entries[0].phase = 'Released'; },
  (copy) => { copy.entries[0].qualification = 'Tested'; },
  (copy) => { copy.entries[0].events.push({ date: '2026-12-19', phase: 'Postponed' }); copy.entries[0].phase = 'Postponed'; },
  (copy) => { copy.entries[0].events.push({ date: '2026-12-19', phase: 'In development' }, { date: '2026-12-18', phase: 'Beta' }); copy.entries[0].phase = 'Beta'; },
]) {
  const copy = fixture();
  change(copy);
  assert.throws(() => validateSchedule(copy, catalog));
}
const reversed = fixture();
reversed.entries.unshift({ ...structuredClone(planned), version: '3.2.0' });
assert.throws(() => validateSchedule(reversed, catalog), /version order/);
const alreadyPublished = fixture();
alreadyPublished.entries[0].version = '3.0.2';
alreadyPublished.entries[0].type = 'Maintenance';
assert.throws(() => validateSchedule(alreadyPublished, catalog), /Published stable release/);
const markedPublished = fixture();
markedPublished.entries[0].phase = 'Released';
markedPublished.entries[0].events.push({ date: '2026-12-18', phase: 'In development' },
  { date: '2026-12-18', phase: 'Feature freeze' }, { date: '2026-12-18', phase: 'Beta' },
  { date: '2026-12-18', phase: 'Release Candidate' }, { date: '2026-12-18', phase: 'Released' });
markedPublished.entries[0].qualification = 'Tested';
markedPublished.entries[0].qualificationUrl = 'https://github.com/vixcpp/vix/actions/runs/50000000000';
assert.throws(() => validateSchedule(markedPublished, catalog));
assert.match(renderCurrentStable(catalog), /href="\/releases\/v3\.0\.2\/"/);
assert.match(renderCurrentStable(futureCatalog), /href="\/releases\/v3\.1\.0\/"/);
assert.doesNotMatch(renderCurrentStable({ releases: [{ tag: 'v3.2.0-rc.1', prerelease: true }, ...catalog.releases] }), /v3\.2\.0/);
const html = await read('dist/releases/schedule/index.html');
const releases = await read('dist/releases/index.html');
const downloads = await read('dist/downloads/index.html');
const search = JSON.parse(await read('dist/search-index.json'));
const sitemap = await read('dist/sitemap.xml');
assert.ok(search.some((item) => item.route === '/releases/schedule/'));
assert.ok(sitemap.includes('<loc>https://vixcpp.com/releases/schedule/</loc>'));
assert.ok(releases.includes('href="/releases/schedule/"'));
assert.ok(downloads.includes('href="/releases/schedule/"'));
assert.match(html, /Release planning and schedule/);
assert.match(html, /Vix 3\.0\.2/);
assert.match(html, /No future version or target date has been announced/);
assert.match(html, /Feature freeze/);
assert.match(html, /Release Candidate/);
assert.match(html, /Postponed/);
assert.match(html, /signed release manifest/);
assert.doesNotMatch(html, /April 2027|August 2027|December 2027|four months|six to eight weeks|three to four weeks|seven to fourteen days/);
assert.ok(!downloads.includes('vix-x86_64-linux-gnu-3.1.0.tar.gz'));
console.log('Release planning: undated and empty schedules, phase history and verified publication boundaries checked');
