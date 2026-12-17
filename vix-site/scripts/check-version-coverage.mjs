import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { loadStatuses } from './status-system.mjs';
import { syncHistories } from './version-histories.mjs';

const root = resolve(import.meta.dirname, '..');
const load = async name => JSON.parse(await readFile(join(root, 'content', name), 'utf8'));
const [coverage, details, publicHistories, filesHistories, statuses] = await Promise.all([
  load('version-history-coverage.json'), load('release-details.json'),
  load('public-version-histories.json'), load('files-version-history.json'), loadStatuses(root),
]);
assert.equal(coverage.version, 1);
assert.equal(coverage.release, 'v3.0.1');
assert.equal(coverage.sourceRevision, details['v3.0.1'].source_commit);
assert.equal(coverage.cliRevision, details['v3.0.1'].cli_commit);
assert.deepEqual(await syncHistories(false), [], 'Generated version histories differ from their canonical data');
const releaseChanges = details['v3.0.1'].changes;
assert.deepEqual(coverage.changes.map(row => row.id).sort(), releaseChanges.map(row => row.id).sort(),
  'Each actual release-page change needs one coverage entry');
const allPublic = new Map(publicHistories.histories.flatMap(history =>
  history.routes.map(route => [route, history])));
const fileMap = { 'files-copy': 'copy_file', 'files-remove': 'remove_tree', 'files-open': 'open' };
const releaseHtml = await readFile(join(root, 'dist/releases/v3.0.1/index.html'), 'utf8');
const sourceRoot = process.env.VIX_RELEASE_SOURCE_ROOT && resolve(process.env.VIX_RELEASE_SOURCE_ROOT);
if (sourceRoot) {
  assert.equal(execFileSync('git', ['-C', sourceRoot, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), coverage.sourceRevision);
  assert.equal(execFileSync('git', ['-C', join(sourceRoot, 'modules/cli'), 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), coverage.cliRevision);
}
for (const row of coverage.changes) {
  assert.equal(row.documentationStatus, 'documented');
  assert.deepEqual(row.versions, ['3.0.0', '3.0.1']);
  assert.ok(row.component && row.change && row.regression.length && row.history.length);
  if (sourceRoot) for (const evidence of row.regression)
    assert.ok(await stat(join(sourceRoot, evidence)).catch(() => null), `${row.id}: missing regression source ${evidence}`);
  const editorial = releaseChanges.find(change => change.id === row.id);
  assert.ok(editorial.links.some(link => row.history.includes(link.url.split('#')[0])),
    `${row.id}: release explanation needs a detailed internal history link`);
  for (const link of editorial.links) assert.ok(releaseHtml.includes(`href="${link.url}"`));
  for (const route of [...row.history, ...row.guides]) {
    assert.match(route, /^\/docs\/[a-z0-9_/-]+\/$/);
    const generated = await readFile(join(root, 'dist', route.slice(1), 'index.html'), 'utf8');
    assert.ok(generated.includes('<main'), `${route}: missing generated page`);
    if (!row.history.includes(route)) continue;
    assert.ok(generated.includes('version-history-table'), `${route}: missing shared history table`);
    assert.ok(generated.includes('href="/docs/statuses/#behavior-status"'));
    assert.ok(generated.includes('technical-status--known-issue') &&
      generated.includes('technical-status--addressed'));
    const history = allPublic.get(route);
    const rows = history?.rows || filesHistories.operations[fileMap[row.id]];
    assert.ok(rows, `${route}: missing canonical rows`);
    assert.deepEqual(rows.map(entry => entry.release).filter((version, index, list) =>
      index === 0 || version !== list[index - 1]), row.versions);
    for (const entry of rows) {
      assert.equal(statuses.get(entry.status)?.category, 'behavior');
      assert.ok(generated.includes(entry.scope), `${route}: missing platform scope`);
      assert.ok(generated.includes(entry.behavior), `${route}: missing observable behavior`);
      assert.ok(generated.includes(entry.limitations), `${route}: missing limits`);
    }
  }
}
assert.equal(allPublic.size, 11);
assert.match(allPublic.get('/docs/reference/network/types/provider/').rows[1].scope, /POSIX/);
assert.match(allPublic.get('/docs/reference/network/types/tcplistener/').rows[1].limitations, /Windows/);
assert.match(allPublic.get('/docs/reference/tls/types/tlschannel/').rows[1].limitations, /TlsChannel::shutdown\(\)/);
assert.match(allPublic.get('/docs/toolchain/commands/run/').rows[0].scope, /standalone/);
console.log('Vix 3.0.1: six release changes mapped to 14 shared history routes and regression evidence');
