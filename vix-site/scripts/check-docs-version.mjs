import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { renderDownloads } from './downloads.mjs';

const root = resolve(import.meta.dirname, '..');
const source = resolve(process.env.VIX_DOC_SOURCE_ROOT || join(root, '../../vix'));
const load = async name => JSON.parse(await readFile(join(root, 'content', name), 'utf8'));
const [review, details, downloads] = await Promise.all([
  load('docs-version-review.json'), load('release-details.json'), renderDownloads(root),
]);
assert.equal(review.version, 1);
const latest = downloads.index.latest_stable;
assert.ok(latest, 'Documentation needs a published stable release');
assert.equal(review.reviewedStableTag, latest.tag,
  'The stable release changed: review current documentation and update docs-version-review.json');
const release = details[latest.tag];
assert.ok(release, 'Current stable release needs reviewed source identities');
const version = latest.tag.slice(1);
assert.equal(new Set(review.currentGuides).size, review.currentGuides.length);
assert.equal(new Set(review.historicalExamples).size, review.historicalExamples.length);
assert.ok(review.currentGuides.every(route => !review.historicalExamples.includes(route)));
const pagePath = route => join(root, 'src/content/docs', route.slice('/docs/'.length), 'index.md');
const readRoute = route => readFile(pagePath(route), 'utf8').catch(() =>
  readFile(join(root, 'src/content/docs', route.slice('/docs/'.length, -1) + '.md'), 'utf8'));
for (const route of review.currentGuides) {
  assert.match(route, /^\/docs\/(?:[a-z0-9/-]+\/)?$/);
  const text = await readRoute(route);
  assert.ok(text.includes(version) || route === '/docs/installation/verification/' && text.includes('/releases/'), `${route}: release context is missing`);
  const html = await readFile(join(root, 'dist', route.slice(1), 'index.html'), 'utf8');
  assert.ok(html.includes(version) || route === '/docs/installation/verification/' && html.includes('/releases/'));
}
for (const route of review.historicalExamples) {
  const text = await readRoute(route);
  assert.ok(text.includes('3.0.0-dev.127227c'), `${route}: older execution evidence lost its version`);
}
const inventories = ['standard', 'files', 'process', 'network', 'concurrency', 'tls', 'http'];
let headers = 0;
for (const group of inventories) {
  const inventory = await load(`${group}-api-inventory.json`);
  const prefix = group === 'standard' ? 'standard' : `domains/${group}`;
  assert.match(inventory.sourceRevision, /^[a-f0-9]{40}$/);
  for (const [name, digest] of Object.entries(inventory.headerSha256)) {
    const path = `${prefix}/include/${name}`;
    const bytes = execFileSync('git', ['-C', source, 'show', `${release.source_commit}:${path}`]);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), digest,
      `${group}: public header changed in ${latest.tag}; refresh the pinned reference and inventory`);
    headers++;
  }
}
const files = await Promise.all([
  'domains/files/index.md', 'domains/files/platform-support.md',
  'domains/files/guarantees-and-limitations.md',
  'reference/files/errors/copy_failed/index.md',
  'reference/files/types/copyoptions/index.md',
  'reference/files/types/copyoptions/replace_existing/index.md',
].map(path => readFile(join(root, 'src/content/docs', path), 'utf8')));
assert.doesNotMatch(files.join('\n'), /3\.0\.0-dev.*bc804a0|outstanding integrity and recursive-removal defects|known copy and removal defects remain|outstanding inheritance defect|current providers.*cleanup defect|A failed copy may leave a partially written destination|its content can be truncated before a later failure/);
const specifications = await readFile(join(root, 'src/content/docs/specifications/index.md'), 'utf8');
assert.doesNotMatch(specifications, /The released 3\.0\.0 headers and verified behavior are authoritative/);
const copying = await readFile(join(root, 'dist/docs/reference/files/functions/copy_file/index.html'), 'utf8');
assert.ok(copying.includes('3.0.0') && copying.includes('3.0.1'));
const platforms = await readRoute('/docs/platforms/');
const platformsHtml = await readFile(join(root, 'dist/docs/platforms/index.html'), 'utf8');
assert.doesNotMatch(platforms, /—/, 'Platform support prose must not use em dashes');
assert.ok(platforms.includes(version), 'Platform support must identify the reviewed stable release');
for (const heading of ['Can I use Vix on my operating system?', 'What do I need to install?',
  'Can I develop for Android or WebAssembly?', 'Which Vix components are available on my platform?',
  'Does Vix require CMake or Ninja?', 'Can I use Vix in production?']) {
  assert.ok(platformsHtml.includes(heading), `Platform support is missing ${heading}`);
}
for (const component of ['Vix Standard', 'Files', 'Process', 'Network', 'Concurrency', 'TLS', 'HTTP']) {
  assert.match(platforms, new RegExp(`\\| \\[${component}\\]\\(/docs/`), `Missing ${component} matrix row`);
}
assert.ok((platformsHtml.match(/<table\b/g) || []).length >= 3, 'Missing platform comparison tables');
for (const label of ['Native host platforms', 'Host build requirements',
  'Cross-compilation targets', 'Component availability']) {
  assert.ok(platformsHtml.includes(`aria-label="${label}"`), `Missing scrollable ${label} table`);
}
assert.match(platformsHtml, /class="platform-table platform-table--components"/);
assert.match(platformsHtml, /<th scope="col">Component<\/th>/);
assert.match(platforms, /physical-device execution not verified/i);
assert.match(platforms, /Process creation unsupported/);
assert.match(platforms, /Unsupported by the current build gate/);
console.log(`Documentation reviewed for ${latest.tag}: ${review.currentGuides.length} current guides, ${headers} public headers compared with published source, historical examples retained`);
