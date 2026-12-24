import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const source = resolve(site, '../../vix');
const root = join(site, 'src/content/docs/reference/standard');
const inventory = JSON.parse(await readFile(join(site, 'content/standard-api-inventory.json'), 'utf8'));
const evidence = JSON.parse(await readFile(join(site, 'content/validation/standard-examples.json'), 'utf8'));
const errors = [];
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const expected = ['Args', 'Print', 'Input', 'Result', 'Error', 'ErrorIdentity', 'Completion', 'Cancellation', 'Duration', 'Deadline', 'MonotonicInstant', 'MonotonicClock', 'WallInstant', 'WallClock', 'standard']
  .map((name) => `vix/${name}.hpp`).sort();
if (Object.keys(inventory.headerSha256).sort().join() !== expected.join())
  errors.push('Standard public header inventory differs from the 14 components and umbrella');
if (inventory.sourceRevision !== evidence.sourceRevision) errors.push('example evidence revision differs from source inventory');
if (evidence.installedCli !== 'vix 3.0.2') errors.push('Standard examples need Vix 3.0.2 evidence');
const released = execFileSync('git', ['rev-parse', 'v3.0.2^{commit}'], { cwd: source, encoding: 'utf8' }).trim();
if (released !== inventory.sourceRevision) errors.push(`Standard source revision differs from v3.0.2: ${released}`);
for (const header of expected) {
  const actual = execFileSync('git', ['show', `${inventory.sourceRevision}:standard/include/${header}`], { cwd: source });
  if (hash(actual) !== inventory.headerSha256[header]) errors.push(`header changed: ${header}`);
}
const seen = new Set();
for (const symbol of inventory.symbols) {
  if (seen.has(symbol.qualifiedName)) errors.push(`duplicate public identity: ${symbol.qualifiedName}`);
  seen.add(symbol.qualifiedName);
  if (!symbol.description?.trim()) errors.push(`missing behavior: ${symbol.qualifiedName}`);
  if (symbol.sourceRevision !== inventory.sourceRevision) errors.push(`stale identity: ${symbol.qualifiedName}`);
  if (!expected.includes(symbol.header)) errors.push(`unknown public header: ${symbol.header}`);
  if (!symbol.route.startsWith('/docs/reference/standard/')) errors.push(`wrong route: ${symbol.route}`);
  const [path, anchor] = symbol.route.split('#');
  const file = join(root, path.slice('/docs/reference/standard/'.length), 'index.md');
  const markdown = await readFile(file, 'utf8').catch(() => '');
  if (!markdown) errors.push(`missing page: ${symbol.route}`);
  if (!markdown.includes(`/${inventory.sourceRevision}/standard/include/${symbol.header}`))
    errors.push(`missing pinned source link: ${symbol.route}`);
  if (anchor) {
    const html = await readFile(join(site, 'dist', path.slice(1), 'index.html'), 'utf8').catch(() => '');
    if (!html.includes(`id="${anchor}"`)) errors.push(`missing member anchor: ${symbol.route}`);
  }
}
async function walk(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else if (entry.name.endsWith('.md')) files.push(path);
  }
  return files;
}
const pages = await walk(root);
const search = JSON.parse(await readFile(join(site, 'dist/search-index.json'), 'utf8'));
const routes = search.filter((item) => item.route.startsWith('/docs/reference/standard/'));
if (routes.length !== pages.length) errors.push(`search has ${routes.length} of ${pages.length} Standard reference pages`);
const sitemap = await readFile(join(site, 'dist/sitemap.xml'), 'utf8');
for (const item of routes) if (!sitemap.includes(`https://vixcpp.com${item.route}</loc>`)) errors.push(`sitemap missing ${item.route}`);
for (const [kind, members] of [['completion', ['value', 'take', 'error']], ['completion-void', ['error']]]) {
  const html = await readFile(join(site, 'dist/docs/reference/standard/types', kind, 'index.html'), 'utf8');
  for (const member of members) {
    if (!html.includes(`href="/docs/reference/standard/types/${kind}/#${member}"`))
      errors.push(`${kind}::${member} does not link to its own API member`);
    if (html.includes(`href="/docs/reference/standard/types/result/#${member}"`))
      errors.push(`${kind}::${member} incorrectly links to Result`);
  }
}
const chapters = join(site, 'src/content/docs/standard');
const actualExamples = [];
for (const file of await walk(chapters)) {
  const text = await readFile(file, 'utf8');
  const page = file.slice(chapters.length + 1).replaceAll('\\', '/');
  let index = 0;
  for (const match of text.matchAll(/```cpp\n([\s\S]*?)\n```(?:\n\n(?:\*\*Terminal\*\*\n\n)?```console\n([\s\S]*?)\n```)?/g)) {
    index++;
    if (!match[1].includes('int main(')) continue;
    if (!match[2] || !/^\$ /m.test(match[2]))
      errors.push(`complete example lacks a terminal command and output: ${page}:${index}`);
    actualExamples.push({ page, block: index, sha256: hash(match[1]), transcriptSha256: match[2] ? hash(match[2]) : null });
    if (/<iostream>|std::cout|std::cin/.test(match[1])) errors.push(`unexpected iostream example: ${page}:${index}`);
  }
}
if (actualExamples.length !== evidence.records.length) errors.push('complete example inventory count changed');
for (const example of actualExamples) {
  const record = evidence.records.find((item) => item.page === example.page && item.block === example.block);
  if (!record || record.sha256 !== example.sha256 || record.transcriptSha256 !== example.transcriptSha256)
    errors.push(`example changed after local validation: ${example.page}:${example.block}`);
  if (record && (!record.compiledAndExecutedWithGcc13 || (example.transcriptSha256 && !record.executedWithVix302)))
    errors.push(`example lacks execution evidence: ${example.page}:${example.block}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Standard reference: ${inventory.symbols.length} public identities, ${pages.length} pages in search and sitemap; ${actualExamples.length} complete examples checked`);
