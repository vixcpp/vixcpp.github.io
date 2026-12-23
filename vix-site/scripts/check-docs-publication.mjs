import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join, resolve, relative } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const docs = join(site, 'src/content/docs');
const dist = join(site, 'dist');
const publication = JSON.parse(await readFile(join(site, 'content/docs-publication.json'), 'utf8'));

async function markdown(dir) {
  const found = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) found.push(...await markdown(path));
    else if (item.name.endsWith('.md')) found.push(path);
  }
  return found;
}
function route(file) {
  let path = relative(docs, file).replaceAll('\\', '/').replace(/\.md$/, '');
  if (path.endsWith('/index')) path = path.slice(0, -6);
  else if (path === 'index') path = '';
  if (path === 'learn') return '/learn/';
  if (path.startsWith('learn/')) return `/learn/${path.slice(6)}/`;
  return `/docs/${path}/`.replace('//', '/');
}
const sources = new Set(publication.published.map(path => join(docs, path)));
for (const reference of publication.references)
  for (const file of await markdown(join(docs, reference.sourceTree))) sources.add(file);
const routes = new Set([...sources].map(route));
const technical = JSON.parse(await readFile(join(site, 'content/technical-status.json'), 'utf8'));
const generatedRoutes = new Set([...technical.issues, ...technical.limitations].map(item => `/docs/statuses/${item.id.toLowerCase()}/`));
assert.equal(routes.size, sources.size, 'published sources have duplicate normalized routes');
const search = JSON.parse(await readFile(join(dist, 'search-index.json'), 'utf8'));
const searchRoutes = new Set(search.map(row => row.route));
for (const publicRoute of routes)
  assert.ok(searchRoutes.has(publicRoute), `search omits published documentation ${publicRoute}`);
for (const publicRoute of searchRoutes)
  assert.ok(routes.has(publicRoute) || generatedRoutes.has(publicRoute) || publicRoute.startsWith('/engineering/') || publicRoute.startsWith('/releases/') || publicRoute.startsWith('/news/'),
    `search contains an unclassified route ${publicRoute}`);
for (const publicRoute of [...routes, ...generatedRoutes]) {
  assert.ok(await stat(join(dist, publicRoute.slice(1), 'index.html')).catch(() => null),
    `missing generated documentation route ${publicRoute}`);
}
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
for (const publicRoute of [...routes, ...generatedRoutes])
  assert.ok(sitemap.includes(`<loc>https://vixcpp.com${publicRoute}</loc>`),
    `sitemap omits ${publicRoute}`);
for (const row of search)
  assert.ok(!row.route.includes('/_drafts/'), `draft entered search: ${row.route}`);
assert.ok(!sitemap.includes('/_drafts/'), 'draft entered sitemap');
assert.ok(!await stat(join(dist, 'docs/_drafts')).catch(() => null), 'draft route was generated');
console.log(`Documentation publication: ${sources.size} canonical pages in search, no drafts`);
