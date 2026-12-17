import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { validateSchedule } from './release-schedule.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFile(join(root, path), 'utf8');
const data = JSON.parse(await read('content/release-schedule.json'));
const catalog = JSON.parse(await read('content/releases.json'));
const entries = validateSchedule(data, catalog);
const future = structuredClone(data);
future.entries = [future.entries[0]];
future.entries[0].phase = 'Released';
future.entries[0].events.push(
  { date: '2027-01-10', phase: 'In development' },
  { date: '2027-03-01', phase: 'Feature freeze' },
  { date: '2027-03-20', phase: 'Beta' },
  { date: '2027-04-05', phase: 'Release Candidate' },
  { date: '2027-04-20', phase: 'Released' },
);
future.entries[0].betaTarget = '2027-03-20';
future.entries[0].candidateTarget = '2027-04-05';
future.entries[0].qualification = 'Tested';
future.entries[0].qualificationUrl = 'https://github.com/vixcpp/vix/actions/runs/50000000000';
const futureCatalog = { releases: [...catalog.releases,
  { tag: 'v3.1.0', published_at: '2027-04-20T12:00:00Z', prerelease: false }] };
assert.equal(validateSchedule(future, futureCatalog)[0].publishedAt, '2027-04-20');
assert.throws(() => validateSchedule(future, catalog));
const fixture = () => structuredClone(data);
for (const change of [
  (copy) => { copy.entries.push(structuredClone(copy.entries[0])); },
  (copy) => { copy.entries[0].targetWindow = '2027-13'; },
  (copy) => { copy.entries[0].phase = 'Released'; },
  (copy) => { copy.entries[0].events.push({ date: '2026-12-18', phase: 'Released' }); copy.entries[0].phase = 'Released'; },
  (copy) => { copy.entries[0].candidateTarget = '2027-03-20'; },
  (copy) => { copy.entries[0].qualification = 'Tested'; },
  (copy) => { copy.entries[1].targetWindow = copy.entries[0].targetWindow; },
]) {
  const copy = fixture();
  change(copy);
  assert.throws(() => validateSchedule(copy, catalog));
}
const html = await read('dist/releases/schedule/index.html');
const releases = await read('dist/releases/index.html');
const downloads = await read('dist/downloads/index.html');
const search = JSON.parse(await read('dist/search-index.json'));
const sitemap = await read('dist/sitemap.xml');
assert.ok(search.some((item) => item.route === '/releases/schedule/'));
assert.ok(sitemap.includes('<loc>https://vixcpp.com/releases/schedule/</loc>'));
assert.ok(releases.includes('href="/releases/schedule/"'));
assert.ok(downloads.includes('href="/releases/schedule/"'));
assert.match(html, /four months/);
assert.match(html, /six to eight weeks/);
assert.match(html, /Feature freeze/);
assert.match(html, /Release Candidate/);
assert.match(html, /Postponed/);
assert.match(html, /critical|serious/);
for (const entry of entries) {
  assert.ok(html.includes(`Vix ${entry.version}`));
  assert.ok(!catalog.releases.some((release) => release.tag === `v${entry.version}` && !release.prerelease));
  assert.ok(!downloads.includes(`vix-x86_64-linux-gnu-${entry.version}.tar.gz`));
}
assert.equal(entries[0].targetWindow, '2027-04');
assert.equal(entries[1].targetWindow, '2027-08');
assert.equal(entries[2].targetWindow, '2027-12');
console.log(`Release schedule: ${entries.length} planned minor windows, phase transitions and publication boundaries verified`);
