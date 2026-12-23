import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { renderDownloads } from './downloads.mjs';
import { loadTechnicalStatus, renderTechnicalStatus } from './technical-status.mjs';

const root = resolve(import.meta.dirname, '..');
const data = JSON.parse(await readFile(join(root, 'content/technical-status.json'), 'utf8'));
const html = await readFile(join(root, 'dist/docs/statuses/index.html'), 'utf8');
const js = await readFile(join(root, 'public/assets/site.js'), 'utf8');
const css = await readFile(join(root, 'public/assets/site.css'), 'utf8');
const catalog = (await renderDownloads(root)).catalog;
const coverage = JSON.parse(await readFile(join(root, 'content/version-history-coverage.json'), 'utf8'));
const ids = [...data.issues, ...data.limitations].map(item => item.id);
assert.equal(new Set(ids).size, ids.length);
assert.ok(data.issues.length >= 9);
assert.ok(data.limitations.length >= 1);
for (const change of coverage.releases.find(item => item.release === 'v3.0.1').changes)
  assert.ok(data.issues.some(item => item.coverage === change.id && item.correction === 'v3.0.1'),
    `Missing technical status record for ${change.id}`);
assert.equal(catalog.releases.find(item => !item.prerelease).tag, 'v3.0.2');
assert.ok(['v3.0.0', 'v3.0.1', 'v3.0.2'].every(tag => catalog.verifiedCurrent.has(tag)));
assert.match(html, /data-default-version="v3\.0\.2"/);
assert.match(html, /<option value="v3\.0\.2">Vix 3\.0\.2<\/option><option value="v3\.0\.1">Vix 3\.0\.1<\/option><option value="v3\.0\.0">Vix 3\.0\.0<\/option>/);
for (const id of ids) {
  assert.match(html, new RegExp(`href="/docs/statuses/${id.toLowerCase()}/"`));
  assert.match(await readFile(join(root, `dist/docs/statuses/${id.toLowerCase()}/index.html`), "utf8"), new RegExp(`id="${id.toLowerCase()}"`));
}
for (const item of data.issues) {
  assert.deepEqual(item.states, [{ version: 'v3.0.0', status: 'known-issue' }, { version: 'v3.0.1', status: 'addressed' }]);
  const detail = await readFile(join(root, `dist/docs/statuses/${item.id.toLowerCase()}/index.html`), "utf8");
  assert.ok(detail.includes(item.conditions) && detail.includes(item.impact));
  assert.ok(html.includes(`data-version="v3.0.0" data-component="${item.component}"`));
  assert.ok(html.includes(`data-version="v3.0.1" data-component="${item.component}"`));
  for (const url of item.documents) assert.ok(detail.includes(`href="${url}"`));
}
for (const id of ['VIX-3-F004', 'VIX-3-F005']) {
  assert.equal(data.issues.find(item => item.id === id).evidence?.kind, 'implementation-source');
  assert.match(await readFile(join(root, `dist/docs/statuses/${id.toLowerCase()}/index.html`), "utf8"), /Implementation source/);
}
for (const item of data.limitations) {
  assert.ok(item.versions.every(v => catalog.verifiedCurrent.has(v)));
  assert.ok(item.versions.includes('v3.0.2'), `${item.id} must remain visible for the current release`);
}
for (const status of ['known-issue', 'under-investigation', 'addressed', 'limitation'])
  assert.ok(html.includes(`data-status-group="${status}"`));
for (const filter of ['status-version', 'status-component', 'status-platform', 'status-state', 'status-query'])
  assert.ok(html.includes(`id="${filter}"`) && js.includes(`'#${filter}'`));
assert.match(html, /No published records match these filters/);
assert.match(html, /This register does not guarantee that no other problems exist/);
assert.match(css, /\.technical-table-scroll\s*\{[^}]*overflow-x:\s*auto/);
assert.match(css, /\.status-registry \[hidden\] \{ display: none !important; \}/);
assert.match(html, /technical-status-tone-positive/);
assert.match(html, /technical-status-tone-caution/);
assert.doesNotMatch(html, /<h1[^>]*>Technical status terms/);
assert.doesNotMatch(html, /(?:critical|high severity|fatal issue)/i);
assert.doesNotMatch(await readFile(join(root, 'src/content/docs/statuses/index.md'), 'utf8'), /—/);
const available = new Set([...data.issues, ...data.limitations].flatMap(item => item.documents.map(url => url.split('#')[0])));
const loaded = await loadTechnicalStatus(root, catalog, available);
const future = renderTechnicalStatus({ ...loaded,
  releases: [{ tag: 'v3.1.0' }, ...loaded.releases], latest: 'v3.1.0',
});
assert.match(future, /data-default-version="v3\.1\.0"/);
assert.doesNotMatch(future, /data-version="v3\.1\.0"/);
const investigation = renderTechnicalStatus({ ...loaded,
  records: { ...loaded.records, issues: [...loaded.records.issues, {
    id: 'VIX-3-X001', title: 'Example open question', component: 'Files', platforms: ['linux'],
    platformScope: 'Linux', conditions: 'Example condition', behavior: 'Outcome is not established.',
    impact: 'Impact is not yet established.', limits: 'No published conclusion.',
    documents: ['/docs/reference/files/functions/open/'],
    states: [{ version: 'v3.1.0', status: 'under-investigation' }],
  }] },
  releases: [{ tag: 'v3.1.0' }, ...loaded.releases], latest: 'v3.1.0',
});
assert.match(investigation, /data-status-group="under-investigation"[\s\S]*data-version="v3\.1\.0" data-component="Files"/);
console.log('Technical status records, version states, filters, links, and static fallback verified');
