import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { loadStatuses, statusLabel } from './status-system.mjs';

const root = resolve(import.meta.dirname, '..');
const data = JSON.parse(await readFile(join(root, 'content/public-version-histories.json'), 'utf8'));
const statuses = await loadStatuses(root);
assert.equal(data.version, 1);

const positions = {
  '/docs/reference/network/types/provider/': '## Execution and lifecycle contract',
  '/docs/reference/network/types/tcplistener/': '## Acceptance and closure contract',
  '/docs/domains/network/connections-and-listeners/': '## Source code',
  '/docs/reference/http/types/persistentserversession/': '## Lifecycle and ownership',
  '/docs/reference/http/functions/https_handshake_persistent/': '## Ownership and lifetime',
  '/docs/domains/http/shutdown-and-closure/': '## Source code',
  '/docs/reference/tls/types/tlschannel/': '## Contract',
  '/docs/domains/tls/shutdown-and-truncation/': '## Source code',
  '/docs/toolchain/distributions/': '## Native SDK',
  '/docs/toolchain/commands/build/': '## Command help',
  '/docs/toolchain/commands/run/': '## Command help',
};
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function renderHistory(history, label) {
  assert.match(history.id, /^[a-z]+(?:-[a-z]+)*$/);
  let previous = [0, 0, 0];
  const cells = history.rows.map(row => {
    assert.deepEqual(Object.keys(row).sort(), ['behavior', 'limitations', 'release', 'scope', 'status']);
    const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(row.release);
    assert.ok(match, `Invalid release in ${history.id}`);
    const current = match.slice(1).map(Number);
    assert.ok(current.some((number, index) => number > previous[index] &&
      current.slice(0, index).every((value, i) => value === previous[i])) ||
      current.every((number, index) => number === previous[index]), `Unordered history: ${history.id}`);
    previous = current;
    for (const field of ['scope', 'behavior', 'limitations']) assert.ok(row[field]?.trim());
    assert.equal(statuses.get(row.status)?.category, 'behavior');
    return '<tr>' + [row.release, row.scope, statusLabel(statuses, row.status, 'behavior'),
      row.behavior, row.limitations].map((value, i) => `<td>${i === 2 ? value : escapeHtml(value)}</td>`).join('') + '</tr>';
  }).join('');
  return `## Version history\n\n<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>\n` +
    `<div class="technical-table-scroll" role="region" aria-label="${escapeHtml(label)} version history" tabindex="0">` +
    '<table class="technical-table version-history-table"><thead><tr>' +
    '<th scope="col">Version</th><th scope="col">Applies to</th>' +
    '<th scope="col"><a href="/docs/statuses/#behavior-status">Status</a></th>' +
    '<th scope="col">Observable behavior</th><th scope="col">Remaining limits</th>' +
    `</tr></thead><tbody>${cells}</tbody></table></div>\n\n` +
    `The Vix 3.0.1 entry was checked against the [published implementation](${history.source}). ` +
    'Other source links and execution records on this page retain their stated revisions.';
}

export async function syncHistories(write = false) {
  const seen = new Set();
  const changes = [];
  for (const history of data.histories) {
    assert.ok(history.rows.length);
    assert.match(history.source, /^https:\/\/github\.com\/vixcpp\/(?:vix|cli)\/blob\/[a-f0-9]{40}\//);
    for (const route of history.routes) {
      assert.match(route, /^\/docs\/[a-z0-9_/-]+\/$/);
      assert.ok(!seen.has(route), `Duplicate history route: ${route}`);
      seen.add(route);
      const marker = positions[route];
      assert.ok(marker, `No insertion point: ${route}`);
      const path = join(root, 'src/content/docs', route.slice('/docs/'.length), 'index.md');
      const actualPath = await readFile(path, 'utf8').then(() => path).catch(() =>
        join(root, 'src/content/docs', route.slice('/docs/'.length, -1) + '.md'));
      const original = await readFile(actualPath, 'utf8');
      const start = `<!-- version-history:${history.id}:start -->`;
      const end = `<!-- version-history:${history.id}:end -->`;
      const block = `${start}\n${renderHistory(history, history.id)}\n${end}\n\n`;
      let updated;
      if (original.includes(start)) {
        const first = original.indexOf(start), last = original.indexOf(end, first);
        assert.ok(last > first && original.indexOf(start, first + start.length) === -1);
        updated = original.slice(0, first) + block + original.slice(last + end.length).replace(/^\n*/, '');
      } else {
        const index = original.indexOf(marker);
        assert.ok(index >= 0, `Missing insertion point in ${route}`);
        updated = original.slice(0, index) + block + original.slice(index);
      }
      if (updated !== original) {
        changes.push(route);
        if (write) await writeFile(actualPath, updated);
      }
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(positions).sort());
  return changes;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename)) {
  const mode = process.argv[2];
  assert.ok(mode === '--write' || mode === '--check');
  const changes = await syncHistories(mode === '--write');
  if (mode === '--check' && changes.length) throw new Error(`Version histories out of sync: ${changes.join(', ')}`);
  console.log(`${mode === '--write' ? 'Updated' : 'Checked'} ${data.histories.length} histories across ${Object.keys(positions).length} routes`);
}
