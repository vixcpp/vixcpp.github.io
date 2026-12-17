import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const statuses = new Set(['Draft', 'Under Review', 'Accepted', 'Rejected', 'Withdrawn', 'Superseded']);
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export function validateVepSnapshot(snapshot) {
  assert.ok(snapshot && Object.keys(snapshot).sort().join() === 'index,sourceRevision');
  assert.match(snapshot.sourceRevision, /^[a-f0-9]{40}$/);
  const index = snapshot.index;
  assert.ok(index && index.version === 1 && Number.isSafeInteger(index.next_id) && index.next_id > 0);
  assert.ok(Array.isArray(index.proposals));
  const seen = new Set();
  for (const item of index.proposals) {
    assert.match(item.id, /^VEP-\d{4}$/);
    assert.ok(!seen.has(item.id));
    seen.add(item.id);
    assert.equal(item.path, `veps/${item.id}.md`);
    assert.ok(item.title && typeof item.title === 'string' && !/[<>]/.test(item.title));
    assert.ok(statuses.has(item.status));
    assert.match(item.created, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(item.discussion, /^https:\/\/github\.com\/vixcpp\/vix\/discussions\/[1-9]\d*$/);
  }
  assert.deepEqual([...seen].map(id => Number(id.slice(4))).sort((a, b) => a - b),
    Array.from({ length: index.next_id - 1 }, (_, i) => i + 1));
  return snapshot;
}
export async function loadVepSnapshot(root) {
  return validateVepSnapshot(JSON.parse(await readFile(join(root, 'content/vep-index.json'), 'utf8')));
}
export function renderVepIndex(snapshot) {
  validateVepSnapshot(snapshot);
  if (!snapshot.index.proposals.length)
    return '<p>No numbered VEPs have been published. Start with the <a href="https://github.com/vixcpp/vix/discussions/categories/ideas">Ideas discussion category</a> and the <a href="https://github.com/vixcpp/vix/blob/main/veps/TEMPLATE.md">proposal template</a>.</p>';
  const rows = snapshot.index.proposals.map(item => `<tr><td><a href="https://github.com/vixcpp/vix/blob/main/${item.path}">${escape(item.id)}</a></td>` +
    `<td>${escape(item.title)}</td><td>${escape(item.status)}</td><td><time datetime="${escape(item.created)}">${escape(item.created)}</time></td>` +
    `<td><a href="${escape(item.discussion)}">Discussion</a></td></tr>`).join('');
  return '<p class="technical-scroll-hint">Scroll horizontally to see every column.</p>' +
    '<div class="technical-table-scroll" role="region" aria-label="Vix Evolution Proposals" tabindex="0">' +
    '<table class="technical-table"><thead><tr><th scope="col">Identifier</th><th scope="col">Title</th>' +
    '<th scope="col">Proposal state</th><th scope="col">Created</th><th scope="col">Public review</th>' +
    `</tr></thead><tbody>${rows}</tbody></table></div>`;
}
