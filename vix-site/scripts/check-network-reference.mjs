import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const source = resolve(site, '../../vix');
const inventory = JSON.parse(await readFile(join(site, 'content/network-api-inventory.json'), 'utf8'));
const evidence = JSON.parse(await readFile(join(site, 'content/validation/network-examples.json'), 'utf8'));
const reference = join(site, 'src/content/docs/reference/network');
const chapters = join(site, 'src/content/docs/domains/network');
const errors = [];
const sha = (value) => createHash('sha256').update(value).digest('hex');
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim();
if (revision !== inventory.sourceRevision || revision !== evidence.sourceRevision) errors.push('audited Network source revision moved');
for (const [header, digest] of Object.entries(inventory.headerSha256)) {
  const bytes = await readFile(join(source, 'domains/network/include', header));
  if (sha(bytes) !== digest) errors.push(`public header changed: ${header}`);
}
const kinds = { type: 9, member: 52, function: 1, enum: 1, enumerator: 2, error: 21 };
for (const [kind, count] of Object.entries(kinds))
  if (inventory.symbols.filter((item) => item.kind === kind).length !== count) errors.push(`unexpected ${kind} inventory`);
const declared = [];
for (const header of ['Address.hpp', 'Errors.hpp']) {
  const body = await readFile(join(source, 'domains/network/include/vix/network', header), 'utf8');
  for (const match of body.matchAll(/inline constexpr auto (\w+) = vix::ErrorIdentity::define<"vix\.network">\((\d+)\);/g))
    declared.push(`${match[1]}:${match[2]}`);
}
const indexed = inventory.symbols.filter((item) => item.kind === 'error').map((item) => {
  const match = item.declaration.match(/auto (\w+) = vix::ErrorIdentity::define<"vix\.network">\((\d+)\);/);
  return match ? `${match[1]}:${match[2]}` : '?';
});
if (declared.sort().join() !== indexed.sort().join()) errors.push('Network error identities differ from source');

const identities = new Set();
for (const item of inventory.symbols) {
  if (identities.has(item.qualifiedName)) errors.push(`duplicate symbol: ${item.qualifiedName}`);
  identities.add(item.qualifiedName);
  if (item.sourceRevision !== revision || !item.description || !item.declaration) errors.push(`incomplete symbol: ${item.qualifiedName}`);
  if (!item.route.startsWith('/docs/reference/network/')) errors.push(`bad route: ${item.route}`);
  const [route, anchor] = item.route.split('#');
  const local = join(reference, route.slice('/docs/reference/network/'.length), 'index.md');
  const markdown = await readFile(local, 'utf8').catch(() => '');
  if (!markdown.includes(`/${revision}/domains/network/include/${item.header}`)) errors.push(`missing pinned declaration: ${item.route}`);
  if (anchor) {
    const html = await readFile(join(site, 'dist', route.slice(1), 'index.html'), 'utf8').catch(() => '');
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
const pages = await walk(reference);
const search = JSON.parse(await readFile(join(site, 'dist/search-index.json'), 'utf8'));
const routes = search.filter((item) => item.route.startsWith('/docs/reference/network/'));
if (pages.length !== 37 || routes.length !== pages.length) errors.push('Network reference search coverage incomplete');
const sitemap = await readFile(join(site, 'dist/sitemap.xml'), 'utf8');
for (const item of routes) if (!sitemap.includes(`https://vixcpp.com${item.route}</loc>`)) errors.push(`missing sitemap route: ${item.route}`);
const checked = new Set();
for (const file of await walk(chapters)) {
  const markdown = await readFile(file, 'utf8');
  if (/\/home\/|\/tmp\/|localhost|std::cout|std::cin|<iostream>|TODO|FIXME/.test(markdown)) errors.push(`nonportable public content: ${file}`);
  const manifest = markdown.match(/\*\*vix\.toml\*\*\n\n```toml\n([\s\S]*?)\n```/);
  const program = markdown.match(/\*\*src\/main\.cpp\*\*\n\n```cpp\n([\s\S]*?)\n```/);
  const session = markdown.match(/```console\n(\$ vix build --quiet\n\$ vix run [\s\S]*?)\n```/);
  if (!manifest && !program && !session) continue;
  const name = file.slice(chapters.length + 1);
  if (!manifest || !program || !session) { errors.push(`incomplete example: ${name}`); continue; }
  const record = evidence.records.find((item) => item.page === name);
  if (!record || record.manifestSha256 !== sha(manifest[1]) || record.sourceSha256 !== sha(program[1]) || record.transcriptSha256 !== sha(session[1]))
    errors.push(`example changed after execution: ${name}`);
  checked.add(name);
}
if (checked.size !== evidence.records.length) errors.push('Network example evidence count differs');
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Network reference: ${inventory.symbols.length} public identities, ${pages.length} pages; ${checked.size} compiled examples recorded`);
