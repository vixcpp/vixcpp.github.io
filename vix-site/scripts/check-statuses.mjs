import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { loadStatuses, statusLabel } from './status-system.mjs';

const root = resolve(import.meta.dirname, '..');
const statuses = await loadStatuses(root);
const history = JSON.parse(await readFile(join(root, 'content/files-version-history.json'), 'utf8'));
const details = JSON.parse(await readFile(join(root, 'content/release-details.json'), 'utf8'));
const css = await readFile(join(root, 'public/assets/site.css'), 'utf8');
const generator = await readFile(join(root, 'scripts/generate-files-reference.py'), 'utf8');
const sitemap = await readFile(join(root, 'dist/sitemap.xml'), 'utf8');
const search = JSON.parse(await readFile(join(root, 'dist/search-index.json'), 'utf8'));
const reference = await readFile(join(root, 'dist/docs/statuses/definitions/index.html'), 'utf8');
const index = await readFile(join(root, 'dist/docs/statuses/index.html'), 'utf8');

assert.equal(history.version, 1);
assert.ok(generator.includes('content/files-version-history.json') && generator.includes('render_version_history(name)'));
assert.ok(sitemap.includes('<loc>https://vixcpp.com/docs/statuses/</loc>'));
assert.ok(search.some(item => item.route === '/docs/statuses/'));
for (const [id, category] of Object.entries({
  'known-issue': 'behavior', addressed: 'behavior', limitation: 'behavior', 'under-investigation': 'behavior',
  tested: 'qualification', 'partially-tested': 'qualification', 'not-verified': 'qualification',
  supported: 'capability', experimental: 'capability', unsupported: 'capability',
})) {
  const item = statuses.get(id);
  assert.equal(item?.category, category, `Missing or misclassified status: ${id}`);
  assert.ok(reference.includes(`id="${id}"`), `Definitions omit ${id}`);
  assert.ok(index.includes(`id="${id}"`), `Legacy anchor omitted: ${id}`);
  assert.ok(reference.includes(item.label));
  assert.ok(statusLabel(statuses, id, category).includes(`technical-status-tone-${item.tone}`));
}
assert.throws(() => statusLabel(statuses, 'tested', 'behavior'), /Wrong behavior status/);
assert.match(reference, /Status is not severity/);
assert.match(reference, /Not verified[\s\S]*Unsupported/);
for (const [name, rows] of Object.entries(history.operations)) {
  assert.match(name, /^[a-z_]+$/);
  const source = await readFile(join(root, `src/content/docs/reference/files/functions/${name}/index.md`), 'utf8');
  const rendered = await readFile(join(root, `dist/docs/reference/files/functions/${name}/index.html`), 'utf8');
  assert.ok(source.includes('<table class="technical-table version-history-table">'));
  assert.ok(rendered.includes('aria-label="' + name + ' version history"'));
  assert.ok(rendered.includes('href="/docs/statuses/#behavior-status"'));
  assert.ok(rendered.includes('role="region"') && rendered.includes('tabindex="0"'));
  const versions = [...source.matchAll(/<tr><td>(\d+\.\d+\.\d+)<\/td>/g)].map(match => match[1]);
  assert.deepEqual(versions, rows.map(row => row.release), `${name}: version order or count differs from canonical data`);
  assert.deepEqual([...versions].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })), versions);
  for (const row of rows) {
    assert.equal(statuses.get(row.status)?.category, 'behavior');
    for (const value of [row.scope, row.behavior, row.limitations])
      assert.ok(source.includes(value) && rendered.includes(value), `${name}: missing history text: ${value}`);
    const marker = `technical-status--${row.status} technical-status-tone-${statuses.get(row.status).tone}`;
    assert.ok(source.includes(marker) && rendered.includes(marker));
    assert.ok(row.scope.trim(), `${name}: empty scope`);
    assert.equal(Object.hasOwn(row, 'severity'), false);
  }
  assert.doesNotMatch(rendered, /<h3[^>]*>Vix 3\.0\.[01]<\/h3>/);
}
for (const name of ['copy_file', 'remove_tree', 'open'])
  assert.ok(history.operations[name], `Missing current Vix 3.0.1 history: ${name}`);
assert.match(history.operations.copy_file[1].scope, /POSIX/);
assert.doesNotMatch(history.operations.copy_file[1].scope, /Windows/);
assert.match(history.operations.open[1].scope, /O_CLOEXEC and O_NONBLOCK/);
for (const release of Object.values(details))
  for (const row of release.qualification) assert.equal(statuses.get(row.status)?.category, 'qualification');
for (const tag of ['v3.0.0', 'v3.0.1']) {
  const html = await readFile(join(root, `dist/releases/${tag}/index.html`), 'utf8');
  assert.ok(html.includes('href="/docs/platforms/"'));
  assert.match(html, /Qualification is limited for:/);
  assert.doesNotMatch(html, /technical-status--(?:tested|partially-tested|not-verified)/);
  assert.doesNotMatch(html, /\b(?:critical|fatal|security vulnerability)\b/i);
}
const blocks = [...css.matchAll(/:root(?:\[data-theme="light"\])?\s*\{([^}]*)\}/g)].map(match => match[1]);
assert.equal(blocks.length >= 2, true);
function token(block, name) {
  const value = block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'))?.[1];
  assert.ok(value, `Missing ${name}`);
  return value;
}
function luminance(hex) {
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
}
for (const block of blocks.slice(0, 2))
  for (const tone of new Set([...statuses.values()].map(item => item.tone))) {
    const ink = luminance(token(block, `status-${tone}-ink`));
    const bg = luminance(token(block, `status-${tone}-bg`));
    const ratio = (Math.max(ink, bg) + .05) / (Math.min(ink, bg) + .05);
    assert.ok(ratio >= 4.5, `${tone} status contrast ${ratio.toFixed(2)} is below 4.5:1`);
    assert.ok(css.includes(`.technical-status-tone-${tone}`));
  }
assert.match(css, /\.technical-table-scroll\s*\{[^}]*overflow-x:\s*auto/);
console.log('Status vocabulary, scoped Files histories, release qualification labels and theme contrast verified');
