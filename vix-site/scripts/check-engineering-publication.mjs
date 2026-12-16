import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const sourceRoot = join(site, 'content/pages/engineering');
const outputRoot = join(site, 'dist');
const manifest = JSON.parse(await readFile(join(site, 'content/engineering-publications.json'), 'utf8'));
assert.equal(manifest.version, 1);
assert.ok(Array.isArray(manifest.publications));
const archive = JSON.parse(await readFile(join(site,
  'content/validation/2026-12-16-engineering-archive-inventory.json'), 'utf8'));
assert.equal(archive.version, 1);
assert.equal(archive.documents.length, 135);
assert.deepEqual(archive.counts, { root: 6, architecture: 8, diagnostics: 41,
  distribution: 4, engineering: 47, registry: 2, standard: 27 });
assert.equal(new Set(archive.documents.map((item) => item.archive_path)).size, 135);
for (const item of archive.documents) {
  assert.match(item.sha256, /^[0-9a-f]{64}$/);
  assert.ok(item.original_purpose && item.historical_status && item.editorial_destination);
  if (item.current_diagnostic_reference)
    assert.ok(await stat(join(outputRoot, item.current_diagnostic_reference.slice(1), 'index.html')).catch(() => null),
      `archive points to missing diagnostic ${item.current_diagnostic_reference}`);
}

async function markdown(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await markdown(path));
    else if (entry.name.endsWith('.md')) files.push(path);
  }
  return files;
}
const categories = new Set(['', 'benchmarks', 'decisions', 'evolution', 'papers',
  'proposals', 'qualification', 'reports', 'research']);
const sourceFiles = await markdown(sourceRoot);
const routes = new Set();
for (const file of sourceFiles) {
  const relativePath = relative(sourceRoot, file).replaceAll('\\', '/');
  assert.ok(relativePath === 'index.md' || relativePath.endsWith('/index.md'),
    `unexpected Engineering source path: ${file}`);
  const path = relativePath === 'index.md' ? '' : relativePath.slice(0, -9);
  const route = `/engineering/${path ? `${path}/` : ''}`;
  routes.add(route);
  const source = await readFile(file, 'utf8');
  assert.doesNotMatch(source, /\/home\/[^\s)]+|\/tmp\/[^\s)]+|BEGIN (?:RSA |EC )?PRIVATE KEY|ghp_[A-Za-z0-9]+|https?:\/\/(?:localhost|127\.0\.0\.1)/i,
    `${route} contains private or local-only material`);
  assert.doesNotMatch(source, /(?:`[A-Za-z0-9_-]+\.md`|\b(?:historical synthesis|public synthesis|source-stage markers|archived documents|private experiment)\b)/i,
    `${route} contains internal archive commentary`);
  if (!categories.has(path))
    assert.ok(manifest.publications.some((item) => item.route === route),
      `${route} is an article without publication metadata`);
}
assert.equal(new Set(manifest.publications.map((item) => item.route)).size,
  manifest.publications.length, 'duplicate Engineering publication');
const search = JSON.parse(await readFile(join(outputRoot, 'search-index.json'), 'utf8'));
const searchRoutes = new Set(search.map((item) => item.route));
assert.deepEqual(new Set(search.filter((item) => item.route.startsWith('/engineering/'))
  .map((item) => item.route)), routes, 'search must cover exactly the published Engineering pages');
const sitemap = await readFile(join(outputRoot, 'sitemap.xml'), 'utf8');
const feed = await readFile(join(outputRoot, 'engineering/feed.xml'), 'utf8');
assert.match(feed, /^<\?xml version="1\.0" encoding="UTF-8"\?><rss /);
assert.equal([...feed.matchAll(/<item>/g)].length, manifest.publications.length);
for (const route of routes) {
  assert.ok(searchRoutes.has(route), `search omits ${route}`);
  assert.ok(sitemap.includes(`<loc>https://vixcpp.com${route}</loc>`), `sitemap omits ${route}`);
  assert.ok(await stat(join(outputRoot, route.slice(1), 'index.html')).catch(() => null),
    `missing generated page ${route}`);
}
for (const item of manifest.publications) {
  assert.ok(routes.has(item.route), `publication has no page: ${item.route}`);
  assert.match(item.published, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Date(`${item.published}T00:00:00Z`).toISOString().slice(0, 10), item.published);
  assert.ok(item.type && item.topic);
  const html = await readFile(join(outputRoot, item.route.slice(1), 'index.html'), 'utf8');
  assert.ok(!html.includes('Historical synthesis'), `internal status is visible: ${item.route}`);
  assert.ok(html.includes(`<meta property="article:published_time" content="${item.published}">`));
  assert.ok(html.includes(`<time datetime="${item.published}">${item.published}</time>`));
  assert.ok(sitemap.includes(`<loc>https://vixcpp.com${item.route}</loc><lastmod>${item.updated || item.published}</lastmod>`),
    `sitemap date is wrong for ${item.route}`);
  const structured = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1];
  assert.ok(structured, `missing structured publication data: ${item.route}`);
  const data = JSON.parse(structured);
  assert.equal(data['@type'], 'TechArticle');
  assert.equal(data.datePublished, item.published);
  if (item.updated) assert.equal(data.dateModified, item.updated);
  assert.equal(data.mainEntityOfPage, `https://vixcpp.com${item.route}`);
  assert.ok(feed.includes(`<guid isPermaLink="true">https://vixcpp.com${item.route}</guid>`),
    `feed omits ${item.route}`);
}
console.log(`Engineering publication: ${routes.size} pages, ${manifest.publications.length} dated articles in search, sitemap and feed`);
