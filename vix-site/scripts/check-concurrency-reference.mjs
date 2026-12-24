import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const source = resolve(site, '../../vix');
const inventory = JSON.parse(await readFile(join(site, 'content/concurrency-api-inventory.json'), 'utf8'));
const evidence = JSON.parse(await readFile(join(site, 'content/validation/concurrency-examples.json'), 'utf8'));
const domainMigration = JSON.parse(await readFile(join(site, 'content/domain-route-migration.json'), 'utf8'));
const migratedChapters = new Map(domainMigration.routes.map((entry) => [entry.source, entry]));
const root = join(site, 'src/content/docs/reference/concurrency');
const chapters = join(site, 'src/content/docs/domains/concurrency');
const frenchChapters = join(site, 'src/translations/fr/docs/domains/concurrency');
const errors = [];
const hash = (value) => createHash('sha256').update(value).digest('hex');
const current = execFileSync('git', ['rev-parse', 'v3.0.2^{commit}'], { cwd: source, encoding: 'utf8' }).trim();
if (current !== inventory.sourceRevision || inventory.version !== '3.0.2') errors.push(`stable source mismatch: ${current}`);
if (evidence.sourceRevision !== inventory.sourceRevision) errors.push('example evidence uses a different source revision');
for (const [header, digest] of Object.entries(inventory.headerSha256)) {
  const bytes = await readFile(join(source, 'domains/concurrency/include', header));
  if (hash(bytes) !== digest) errors.push(`public header changed: ${header}`);
}
const publicHeader = await readFile(join(source, 'domains/concurrency/include/vix/concurrency/ExecutionResource.hpp'), 'utf8');
const declaredErrors = [...publicHeader.matchAll(/inline constexpr auto (\w+) = ErrorIdentity::define<"vix.concurrency">\((\d+)\);/g)]
  .map((match) => `${match[1]}:${match[2]}`).sort();
const indexedErrors = inventory.symbols.filter((item) => item.kind === 'error')
  .map((item) => {
    const match = item.declaration.match(/auto (\w+) = ErrorIdentity::define<"vix.concurrency">\((\d+)\);/);
    return match ? `${match[1]}:${match[2]}` : '?';
  }).sort();
if (declaredErrors.join() !== indexedErrors.join()) errors.push('public error identities differ from source');
const names = new Set();
for (const item of inventory.symbols) {
  if (names.has(item.qualifiedName)) errors.push(`duplicate identity: ${item.qualifiedName}`);
  names.add(item.qualifiedName);
  if (item.sourceRevision !== inventory.sourceRevision || !item.description?.trim()) errors.push(`incomplete identity: ${item.qualifiedName}`);
  if (!item.route.startsWith('/docs/reference/concurrency/')) errors.push(`wrong route: ${item.route}`);
  const [path, anchor] = item.route.split('#');
  const file = join(root, path.slice('/docs/reference/concurrency/'.length), 'index.md');
  const markdown = await readFile(file, 'utf8').catch(() => '');
  if (!markdown.includes(`/${inventory.sourceRevision}/domains/concurrency/include/${item.header}`)) errors.push(`missing pinned declaration: ${item.route}`);
  if (item.kind === 'error' && !markdown.includes(item.declaration))
    errors.push(`error declaration differs from stable header: ${item.route}`);
  if (anchor) {
    const html = await readFile(join(site, 'dist', path.slice(1), 'index.html'), 'utf8').catch(() => '');
    if (!html.includes(`id="${anchor}"`)) errors.push(`missing member anchor: ${item.route}`);
  }
}
async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else if (entry.name.endsWith('.md')) files.push(path);
  }
  return files;
}
const pages = await walk(root);
for (const file of await walk(chapters)) {
  const route = `/docs/domains/concurrency/${file.slice(chapters.length + 1).replace(/(?:index)?\.md$/, '').replace(/\/$/, '')}`;
  const pathname = route.endsWith('/concurrency/') ? route : `${route}/`;
  if (!['api-reference', 'cancellation-deadlines', 'capacity-and-shutdown',
    'correctness-and-troubleshooting', 'execution-model', 'getting-started',
    '', 'ownership-and-synchronization', 'platform-support',
    'results-and-notifications'].includes(pathname.split('/')[4] || '')) continue;
  const migrated = migratedChapters.get(pathname);
  const destination = migrated ? migrated.destination.split('#')[0] : pathname;
  const html = await readFile(join(site, 'dist', destination.slice(1), 'index.html'), 'utf8').catch(() => '');
  for (const anchor of ['source-code', 'related-documentation'])
    if (!html.includes(`id="${migrated?.fragments[anchor] || anchor}"`))
      errors.push(`legacy anchor missing: ${pathname}#${anchor}`);
}
const search = JSON.parse(await readFile(join(site, 'dist/search-index.json'), 'utf8'));
const routes = search.filter((item) => item.route.startsWith('/docs/reference/concurrency/'));
if (routes.length !== pages.length) errors.push(`search indexes ${routes.length} of ${pages.length} reference pages`);
const sitemap = await readFile(join(site, 'dist/sitemap.xml'), 'utf8');
for (const item of routes) if (!sitemap.includes(`https://vixcpp.com${item.route}</loc>`)) errors.push(`sitemap missing ${item.route}`);
const actual = [];
for (const file of await walk(chapters)) {
  const text = await readFile(file, 'utf8');
  if (/\/home\/|localhost|std::cout|std::cin|<iostream>/.test(text)) errors.push(`nonportable public content: ${file}`);
  const page = file.slice(chapters.length + 1).replaceAll('\\', '/');
  const frenchFile = page === 'index.md' ? join(frenchChapters, 'index.md')
    : join(frenchChapters, page.slice(0, -3), 'index.md');
  const french = await readFile(frenchFile, 'utf8').catch(() => '');
  const codeBlocks = (value) => [...value.matchAll(/```(cpp|console|toml)\n([\s\S]*?)\n```/g)]
    .map((match) => `${match[1]}:${hash(match[2])}`);
  if (codeBlocks(text).join() !== codeBlocks(french).join())
    errors.push(`English/French example mismatch: ${page}`);
  let block = 0;
  for (const match of text.matchAll(/```cpp\n((?:(?!\n```)[\s\S])*)\n```\n\n```console\n((?:(?!\n```)[\s\S])*)\n```/g)) {
    block++;
    if (!match[1].includes('int main()')) continue;
    actual.push({ page, block, sha256: hash(match[1]), transcriptSha256: hash(match[2]) });
  }
}
const projectPage = await readFile(join(chapters, evidence.nativeProject.page), 'utf8');
const project = /\*\*vix\.toml\*\*\n\n```toml\n([\s\S]*?)\n```[\s\S]*?\*\*src\/main\.cpp\*\*\n\n```cpp\n([\s\S]*?)\n```[\s\S]*?\*\*Terminal \(Linux x86-64, Vix 3\.0\.2\)\*\*\n\n```console\n([\s\S]*?)\n```/.exec(projectPage);
if (!project || hash(project[1]) !== evidence.nativeProject.manifestSha256 ||
    hash(project[2]) !== evidence.nativeProject.sourceSha256 ||
    hash(project[3]) !== evidence.nativeProject.transcriptSha256)
  errors.push('native project changed after validation');
if (actual.length !== evidence.records.length) errors.push('complete example count differs from validation evidence');
for (const example of actual) {
  const record = evidence.records.find((item) => item.page === example.page && item.block === example.block);
  if (!record || record.sha256 !== example.sha256 || record.transcriptSha256 !== example.transcriptSha256)
    errors.push(`complete example changed after validation: ${example.page}:${example.block}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Concurrency reference: ${inventory.symbols.length} public identities, ${pages.length} pages; ${actual.length} compiled examples recorded`);
