// Historical migration check. It intentionally compares with the frozen
// pre-migration snapshot and is not part of the ongoing npm check command.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const dist = join(site, 'dist');
const baseline = JSON.parse(await readFile(join(site, 'content/validation/documentation-route-baseline.json'), 'utf8'));
const inventory = JSON.parse(await readFile(join(site, 'content/validation/documentation-migration-inventory.json'), 'utf8'));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
async function htmlPages(dir) {
  const found = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) found.push(...await htmlPages(path));
    else if (entry.name === 'index.html') found.push(path);
  }
  return found;
}
const pages = await htmlPages(dist);
const routes = pages.map((path) => '/' + path.slice(dist.length + 1, -'index.html'.length).replaceAll('\\', '/'));
routes.sort();
assert.deepEqual(routes, baseline.routes, 'public routes changed during the migration');
const search = JSON.parse(await readFile(join(dist, 'search-index.json'), 'utf8'));
assert.deepEqual(search.map((row) => row.route).sort(), baseline.searchRoutes,
  'search routes changed during the migration');
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
assert.deepEqual([...sitemap.matchAll(/<loc>https:\/\/vixcpp\.com([^<]+)<\/loc>/g)]
  .map((match) => match[1]).sort(), baseline.sitemapRoutes,
  'sitemap routes changed during the migration');
for (const [route, expected] of Object.entries(baseline.htmlSha256)) {
  const path = join(dist, route.slice(1), 'index.html');
  assert.equal(sha256(await readFile(path)), expected, `rendered page changed: ${route}`);
}
for (const item of inventory.files) {
  const path = join(site, item.proposedCanonicalPath);
  assert.equal(sha256(await readFile(path)), item.sha256,
    `migration changed source bytes: ${item.existingPath}`);
}
for (const old of ['content/pages/docs', 'content/pages/learn', 'src/generated/docs-content'])
  assert.ok(!await stat(join(site, old)).catch(() => null), `competing source remains: ${old}`);
console.log(`Migration preserved ${routes.length} routes, ${search.length} search entries, ${baseline.sitemapRoutes.length} sitemap entries, ${inventory.files.length} source artifacts, and every rendered page byte-for-byte`);
