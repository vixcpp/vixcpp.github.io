import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const source = resolve(site, '../../vix');
const inventory = JSON.parse(await readFile(join(site, 'content/process-api-inventory.json'), 'utf8'));
const evidence = JSON.parse(await readFile(join(site, 'content/validation/process-examples.json'), 'utf8'));
const reference = join(site, 'src/content/docs/reference/process');
const chapters = join(site, 'src/content/docs/domains/process');
const errors = [];
const sha = (value) => createHash('sha256').update(value).digest('hex');
const revision = execFileSync('git', ['rev-parse', 'v3.0.2^{commit}'], { cwd: source, encoding: 'utf8' }).trim();
if (revision !== inventory.sourceRevision || inventory.version !== '3.0.2') errors.push('Process reference differs from published Vix 3.0.2');
if (evidence.sourceRevision !== inventory.sourceRevision) errors.push('example evidence has a different source revision');
for (const [header, digest] of Object.entries(inventory.headerSha256)) {
  const bytes = execFileSync('git', ['show', `${revision}:domains/process/include/${header}`], { cwd: source });
  if (sha(bytes) !== digest) errors.push(`public header changed: ${header}`);
}
const errorHeader = execFileSync('git', ['show', `${revision}:domains/process/include/vix/process/Errors.hpp`], { cwd: source, encoding: 'utf8' });
const declared = [...errorHeader.matchAll(/inline constexpr auto (\w+) = ErrorIdentity::define<"vix.process">\((\d+)\);/g)]
  .map((m) => `${m[1]}:${m[2]}`).sort();
const indexed = inventory.symbols.filter((item) => item.kind === 'error')
  .map((item) => { const m = item.declaration.match(/auto (\w+) = ErrorIdentity::define<"vix.process">\((\d+)\);/); return m ? `${m[1]}:${m[2]}` : '?'; }).sort();
if (declared.join() !== indexed.join()) errors.push('Process error identities differ from source');
const kinds = { type: 12, member: 106, function: 1, enum: 1, enumerator: 2, error: 20 };
for (const [kind, count] of Object.entries(kinds))
  if (inventory.symbols.filter((item) => item.kind === kind).length !== count) errors.push(`unexpected ${kind} inventory`);
const identities = new Set();
for (const item of inventory.symbols) {
  if (identities.has(item.qualifiedName)) errors.push(`duplicate symbol: ${item.qualifiedName}`);
  identities.add(item.qualifiedName);
  if (item.sourceRevision !== revision || !item.description || !item.declaration) errors.push(`incomplete symbol: ${item.qualifiedName}`);
  if (!item.route.startsWith('/docs/reference/process/')) errors.push(`bad route: ${item.route}`);
  const [route, anchor] = item.route.split('#');
  const local = join(reference, route.slice('/docs/reference/process/'.length), 'index.md');
  const markdown = await readFile(local, 'utf8').catch(() => '');
  if (!markdown.includes(`/${revision}/domains/process/include/${item.header}`)) errors.push(`missing pinned declaration: ${item.route}`);
  if (anchor) {
    const html = await readFile(join(site, 'dist', route.slice(1), 'index.html'), 'utf8').catch(() => '');
    if (!html.includes(`id="${anchor}"`)) errors.push(`missing member anchor: ${item.route}`);
  }
}
async function walk(dir) {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...await walk(path));
    else if (entry.name.endsWith('.md')) result.push(path);
  }
  return result;
}
const pages = await walk(reference);
const search = JSON.parse(await readFile(join(site, 'dist/search-index.json'), 'utf8'));
const routes = search.filter((item) => item.route.startsWith('/docs/reference/process/'));
if (routes.length !== pages.length) errors.push('Process reference search coverage incomplete');
const sitemap = await readFile(join(site, 'dist/sitemap.xml'), 'utf8');
for (const item of routes) if (!sitemap.includes(`https://vixcpp.com${item.route}</loc>`)) errors.push(`missing sitemap route: ${item.route}`);
const found = [];
for (const file of await walk(chapters)) {
  const markdown = await readFile(file, 'utf8');
  if (/\/home\/|\/tmp\/|localhost|std::cout|std::cin|<iostream>|TODO|FIXME/.test(markdown)) errors.push(`nonportable public content: ${file}`);
  const programs = [...markdown.matchAll(/\*\*(?:src\/)?main\.cpp\*\*\n\n```cpp\n([\s\S]*?)\n```\n\n```console\n([\s\S]*?)\n```/g)];
  for (const [index, match] of programs.entries())
    found.push({ page: file.slice(chapters.length + 1), ...(index ? { part: `program-${index + 1}` } : {}),
      sha256: sha(match[1]), transcriptSha256: sha(match[2]) });
}
const started = await readFile(join(chapters, 'getting-started.md'), 'utf8');
const twoTarget = started.split('## Two executable targets')[1]?.split('## Source code')[0] ?? '';
const sources = [...twoTarget.matchAll(/\*\*(vix\.toml|src\/child\.cpp|src\/parent\.cpp)\*\*\n\n```(?:toml|cpp)\n([\s\S]*?)\n```/g)];
const session = twoTarget.match(/```console\n([\s\S]*?)\n```/);
if (sources.length !== 3 || !session) errors.push('two-target Process example is incomplete');
else found.push({ page: 'getting-started.md', part: 'two-target', sha256: sha(sources.map((item) => item[2]).join('\n')), transcriptSha256: sha(session[1]) });
if (found.length !== evidence.records.length) errors.push('complete Process example count changed');
for (const item of found) {
  const record = evidence.records.find((entry) => entry.page === item.page && entry.part === item.part);
  if (!record || record.sha256 !== item.sha256 || record.transcriptSha256 !== item.transcriptSha256)
    errors.push(`Process example changed after execution: ${item.page}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Process reference: ${inventory.symbols.length} public identities, ${pages.length} pages; ${found.length} compiled examples recorded`);
