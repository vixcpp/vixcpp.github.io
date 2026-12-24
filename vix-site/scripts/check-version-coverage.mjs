import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadStatuses } from './status-system.mjs';
import { syncHistories } from './version-histories.mjs';
import { releaseInlineTokens } from './release-inline.mjs';

const root = resolve(import.meta.dirname, '..');
const load = async name => JSON.parse(await readFile(join(root, 'content', name), 'utf8'));
const [coverage, details, publicHistories, filesHistories, statuses] = await Promise.all([
  load('version-history-coverage.json'), load('release-details.json'),
  load('public-version-histories.json'), load('files-version-history.json'), loadStatuses(root),
]);
const domainMigration = JSON.parse(await readFile(join(root, 'content/domain-route-migration.json'), 'utf8'));
const migratedRoutes = new Map(domainMigration.routes.map((entry) => [entry.source, entry.destination.split('#')[0]]));
assert.equal(coverage.version, 2);
assert.ok(Array.isArray(coverage.releases) && coverage.releases.length);
assert.deepEqual(await syncHistories(false), [], 'Generated version histories differ from canonical data');
const sourceRoot = process.env.VIX_RELEASE_SOURCE_ROOT && resolve(process.env.VIX_RELEASE_SOURCE_ROOT);
const sourceHead = sourceRoot && execFileSync('git', ['-C', sourceRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const historiesByRoute = new Map();
for (const history of publicHistories.histories)
  for (const { route } of history.routes)
    historiesByRoute.set(route, [...(historiesByRoute.get(route) || []), history]);
for (const [operation, rows] of Object.entries(filesHistories.operations))
  historiesByRoute.set(`/docs/reference/files/functions/${operation}/`, [{ id: operation, rows }]);

const declared = new Set(Object.entries(details).flatMap(([tag, item]) =>
  (item.changes || []).map(change => `${tag}:${change.id}`)));
const covered = new Set();
const usedPublicRoutes = new Set();
for (const release of coverage.releases) {
  assert.match(release.release, /^v\d+\.\d+\.\d+$/);
  const editorial = details[release.release];
  assert.ok(editorial, `No reviewed release details: ${release.release}`);
  assert.equal(release.sourceRevision, editorial.source_commit);
  assert.equal(release.cliRevision, editorial.cli_commit);
  const releaseHtml = await readFile(join(root, 'dist/releases', release.release, 'index.html'), 'utf8');
  const publishedVersion = release.release.slice(1);
  for (const change of release.changes) {
    const key = `${release.release}:${change.id}`;
    assert.ok(!covered.has(key), `Duplicate coverage entry: ${key}`);
    covered.add(key);
    assert.equal(change.documentationStatus, 'documented');
    assert.ok(change.component && change.change && change.regression.length && change.history.length);
    assert.ok(change.versions.includes(publishedVersion), `${key}: history excludes its release`);
    const explained = editorial.changes?.find(item => item.id === change.id);
    assert.ok(explained, `${key}: no authored release explanation`);
    const referenced = explained.paragraphs.flatMap(paragraph => releaseInlineTokens(paragraph).links);
    assert.ok(referenced.some(url => change.history.includes(url.split('#')[0])),
      `${key}: release explanation needs a detailed internal history link`);
    for (const url of referenced) assert.ok(releaseHtml.includes(`href="${url}"`));
    if (sourceRoot && sourceHead === release.sourceRevision) {
      assert.equal(execFileSync('git', ['-C', join(sourceRoot, 'modules/cli'), 'rev-parse', 'HEAD'],
        { encoding: 'utf8' }).trim(), release.cliRevision);
      for (const evidence of change.regression)
        assert.ok(await stat(join(sourceRoot, evidence)).catch(() => null), `${key}: missing regression source ${evidence}`);
    }
    for (const route of [...change.history, ...change.guides]) {
      assert.match(route, /^\/docs\/[a-z0-9_/-]+\/$/);
      const html = await readFile(join(root, 'dist', (migratedRoutes.get(route) || route).slice(1), 'index.html'), 'utf8');
      assert.ok(html.includes('<main'), `${route}: missing generated page`);
      if (!change.history.includes(route)) continue;
      assert.ok(html.includes('version-history-table') &&
        html.includes('href="/docs/statuses/#behavior-status"'), `${route}: missing shared history`);
      const matching = historiesByRoute.get(route)?.find(history =>
        change.versions.every(version => history.rows.some(row => row.release === version)));
      assert.ok(matching, `${key}: canonical history missing ${route}`);
      if (publicHistories.histories.includes(matching)) usedPublicRoutes.add(route);
      for (const version of change.versions) {
        const rows = matching.rows.filter(row => row.release === version);
        assert.ok(rows.length, `${key}: missing ${version} row at ${route}`);
        for (const row of rows) {
          assert.equal(statuses.get(row.status)?.category, 'behavior');
          assert.ok(row.scope.trim() && row.behavior.trim() && row.limitations.trim());
          for (const text of [row.scope, row.behavior, row.limitations])
            assert.ok(html.includes(text), `${route}: missing history text ${text}`);
        }
      }
    }
  }
}
assert.deepEqual([...covered].sort(), [...declared].sort(),
  'Every declared public release change needs reviewed documentation coverage');
const publicRoutes = publicHistories.histories.flatMap(history => history.routes.map(item => item.route));
assert.deepEqual([...usedPublicRoutes].sort(), [...new Set(publicRoutes)].sort(),
  'A public version history is not linked to a declared release change');
console.log(`${coverage.releases.length} release coverage record(s): ${covered.size} public changes mapped to ${historiesByRoute.size} history routes`);
