import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const config = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'));
assert.equal(config.outputDirectory, 'dist');
assert.ok(Array.isArray(config.redirects));
const legacy = config.redirects.filter(rule => rule.has?.some(condition => condition.type === 'host'));
assert.ok(legacy.length > 0);
const sources = new Set();
for (const rule of legacy) {
  assert.equal(rule.permanent, true, `Legacy redirect is not HTTP 308: ${rule.source}`);
  assert.deepEqual(rule.has, [{ type: 'host', value: { eq: 'docs.vixcpp.com' } }]);
  assert.ok(!sources.has(rule.source), `Duplicate legacy redirect: ${rule.source}`);
  sources.add(rule.source);
  assert.match(rule.destination, /^https:\/\/(?:www|archive)\.vixcpp\.com\//);
  if (rule.destination.startsWith('https://www.vixcpp.com/')) {
    const destinations = rule.destination.includes(':command')
      ? 'add build dev fmt install new publish remove run update upgrade'.split(' ').map(command => rule.destination.replace(':command', command))
      : rule.destination.includes(':section')
        ? 'learn downloads engineering news community'.split(' ').map(section => rule.destination.replace(':section', section))
      : [rule.destination];
    for (const destination of destinations) {
      const path = new URL(destination).pathname;
      const file = path.endsWith('.xml') || path.endsWith('.txt')
        ? join(root, 'dist', path.slice(1))
        : join(root, 'dist', path.slice(1), 'index.html');
      assert.ok((await stat(file)).isFile(), `Legacy destination is not published: ${path}`);
    }
  }
}
assert.equal(legacy[0].source, '/');
assert.equal(legacy[0].destination, 'https://www.vixcpp.com/docs/');
assert.equal(legacy.at(-1).source, '/:path(.*)');
assert.equal(legacy.at(-1).destination, 'https://archive.vixcpp.com/:path');
const unscoped = config.redirects.filter(rule => !rule.has);
assert.deepEqual(unscoped.slice(0, 2), [
  { source: '/install', destination: '/downloads/', permanent: true },
  { source: '/blog', destination: '/news/', permanent: true },
]);
const standardMigration = JSON.parse(await readFile(join(root, 'content/standard-route-migration.json'), 'utf8'));
const domainMigration = JSON.parse(await readFile(join(root, 'content/domain-route-migration.json'), 'utf8'));
assert.equal(standardMigration.version, 1);
assert.equal(domainMigration.version, 1);
const migration = [...standardMigration.routes, ...domainMigration.routes];
const chaptersByUnit = new Map();
for (const entry of migration) {
  const unit = entry.destination.split('#')[0];
  const chapter = entry.source.split('/').at(-2);
  if (!chaptersByUnit.has(unit)) chaptersByUnit.set(unit, []);
  chaptersByUnit.get(unit).push(chapter);
}
const expectedRules = [...chaptersByUnit].flatMap(([unit, chapters]) =>
  ['', '/fr'].flatMap(prefix => ['/', ''].map(trailing => ({
    source: `${prefix}${unit}:chapter(${chapters.join('|')})${trailing}`,
    destination: `${prefix}${unit}?legacy=:chapter`,
    permanent: true,
  }))));
assert.deepEqual(unscoped.slice(2), expectedRules, 'Learning HTTP 308 redirects differ from the migration maps');
const migrated = new Set();
const sitemap = await readFile(join(root, 'dist/sitemap.xml'), 'utf8');
for (const entry of migration) {
  assert.ok(!migrated.has(entry.source), `Duplicate learning migration: ${entry.source}`);
  migrated.add(entry.source);
  for (const prefix of ['', '/fr']) {
    const source = `${prefix}${entry.source}`;
    const destination = `${prefix}${entry.destination}`;
    const [base, chapter] = destination.split('#');
    const stub = await readFile(join(root, 'dist', source.slice(1), 'index.html'), 'utf8');
    const target = await readFile(join(root, 'dist', base.slice(1), 'index.html'), 'utf8');
    assert.ok(stub.includes(`content="0;url=${destination}"`), `Missing static redirect: ${source}`);
    assert.ok(stub.includes(`href="https://vixcpp.com${base}"`), `Missing canonical target: ${source}`);
    assert.ok(target.includes(`id="${chapter}"`), `Missing learning destination: ${destination}`);
    assert.ok(!sitemap.includes(`<loc>https://vixcpp.com${source}</loc>`), `Legacy URL in sitemap: ${source}`);
    for (const mapped of Object.values(entry.fragments))
      assert.ok(target.includes(`id="${mapped}"`), `Missing migrated fragment: ${base}#${mapped}`);
  }
}
console.log(`Legacy docs redirects: ${legacy.length} host-scoped HTTP 308 rules, destinations and fallback verified`);
console.log(`Learning docs redirects: ${expectedRules.length} HTTP 308 rules, ${migrated.size} bilingual static aliases and fragment targets verified`);
