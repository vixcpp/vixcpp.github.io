import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { renderDownloads } from './downloads.mjs';
import { loadStatuses } from './status-system.mjs';

const root = resolve(import.meta.dirname, '..');
const read = path => readFile(join(root, path), 'utf8');
const publication = JSON.parse(await read('content/docs-publication.json'));
const statuses = await loadStatuses(root);
const { index } = await renderDownloads(root);
const current = index.latest_stable.tag;
const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(current);
assert.ok(match, 'latest stable version is not MAJOR.MINOR.PATCH');
const minor = `${match[1]}.${match[2]}`;
const routes = ['project/', 'project/versioning/', 'project/compatibility/', 'project/maintenance/'];
for (const route of routes) {
  assert.ok(publication.published.includes(`${route}index.md`), `${route} is not published`);
  const html = await read(`dist/docs/${route}index.html`);
  assert.ok(html.includes(`<link rel="canonical" href="https://vixcpp.com/docs/${route}">`));
}
const versioning = await read('dist/docs/project/versioning/index.html');
for (const term of ['MAJOR.MINOR.PATCH', 'Major', 'Minor', 'Patch', 'Standard revision', 'not a published release'])
  assert.ok(versioning.includes(term), `Versioning omits ${term}`);
const compatibility = await read('dist/docs/project/compatibility/index.html');
for (const term of ['Source', 'API', 'Behavior', 'Binary and ABI', 'Toolchain', 'SDK', 'Platform', 'Registry protocol', 'Standard conformance'])
  assert.ok(compatibility.includes(term), `Compatibility omits ${term}`);
assert.match(compatibility, /does not promise universal ABI stability/);
for (const id of ['supported', 'experimental', 'unsupported', 'tested', 'not-verified']) {
  assert.ok(statuses.has(id));
  assert.ok(compatibility.includes(`/docs/statuses/#${id}`));
}
const maintenance = await read('dist/docs/project/maintenance/index.html');
assert.ok(maintenance.includes(`Vix ${minor}`), 'maintained series differs from the signed stable catalog');
assert.match(maintenance, /up to four months/);
assert.match(maintenance, /No more than two minor series/);
assert.match(maintenance, /no long-term-support designation/i);
assert.doesNotMatch(maintenance, /Vix 3\.0\.0 (?:is|was) (?:unsupported|obsolete|end.of.life)/i);
const template = await read('content/templates/release-compatibility-review.md');
for (const term of ['Source compatibility', 'Binary/ABI', 'Registry protocol', 'migration', 'API histories'])
  assert.ok(template.toLowerCase().includes(term.toLowerCase()), `Review template omits ${term}`);
const search = JSON.parse(await read('dist/search-index.json'));
const sitemap = await read('dist/sitemap.xml');
for (const route of routes) {
  assert.ok(search.some(item => item.route === `/docs/${route}`));
  assert.ok(sitemap.includes(`https://vixcpp.com/docs/${route}`));
}
const releases = await read('dist/releases/index.html');
const downloads = await read('dist/downloads/index.html');
for (const [page, link] of [[releases, '/docs/project/maintenance/'], [downloads, '/docs/project/compatibility/']])
  assert.ok(page.includes(`href="${link}"`));
console.log(`Project policy: ${current} current stable, ${routes.length} published routes, separate compatibility and maintenance checks`);
