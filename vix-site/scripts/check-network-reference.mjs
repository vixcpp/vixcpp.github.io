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
const revision = execFileSync('git', ['rev-parse', 'v3.0.2^{commit}'], { cwd: source, encoding: 'utf8' }).trim();
if (revision !== inventory.sourceRevision || inventory.version !== '3.0.2' || revision !== evidence.sourceRevision)
  errors.push('Network reference differs from published Vix 3.0.2');
for (const [header, digest] of Object.entries(inventory.headerSha256)) {
  const bytes = execFileSync('git', ['show', `${revision}:domains/network/include/${header}`], { cwd: source });
  if (sha(bytes) !== digest) errors.push(`public header changed: ${header}`);
}
const kinds = { type: 9, member: 52, function: 1, enum: 1, enumerator: 2, error: 21 };
for (const [kind, count] of Object.entries(kinds))
  if (inventory.symbols.filter((item) => item.kind === kind).length !== count) errors.push(`unexpected ${kind} inventory`);
const declared = [];
for (const header of ['Address.hpp', 'Errors.hpp']) {
  const body = execFileSync('git', ['show', `${revision}:domains/network/include/vix/network/${header}`], { cwd: source, encoding: 'utf8' });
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
  const name = file.slice(chapters.length + 1);
  const programs = [...markdown.matchAll(/```cpp\n([\s\S]*?)\n```/g)];
  const sessions = [...markdown.matchAll(/```console\n(\$ vix main\.cpp\n[\s\S]*?)\n```/g)];
  for (const session of sessions) {
    const program = programs.filter((item) => item.index < session.index).at(-1);
    if (!program) { errors.push(`incomplete example: ${name}`); continue; }
    const record = evidence.records.find((item) => item.page === name && item.sourceSha256 === sha(program[1]));
    if (!record || record.transcriptSha256 !== sha(session[1]))
      errors.push(`example changed after execution: ${name}`);
    checked.add(`${name}:${sha(program[1])}`);
  }
}
if (checked.size !== evidence.records.length) errors.push('Network example evidence count differs');
for (const project of evidence.projects || []) {
  const markdown = await readFile(join(chapters, project.page), 'utf8');
  for (const [label, kind, expected] of [
    ['vix.toml', 'toml', project.manifestSha256],
    ['src/server.cpp', 'cpp', project.serverSha256],
    ['src/client.cpp', 'cpp', project.clientSha256],
  ]) {
    const pattern = '\\*\\*' + label.replace('.', '\\.') + '\\*\\*\\n\\n```' + kind + '\\n([\\s\\S]*?)\\n```';
    const match = markdown.match(new RegExp(pattern));
    if (!match || sha(match[1]) !== expected) errors.push(`project source changed after execution: ${project.page} ${label}`);
  }
  const sessions = [...markdown.matchAll(/```console\n([\s\S]*?)\n```/g)].map((match) => sha(match[1]));
  if (sessions.join() !== project.transcriptSha256.join()) errors.push(`project transcript changed after execution: ${project.page}`);
}
for (const locale of ['', 'fr/']) {
  const networkGuide = await readFile(join(site, 'dist', locale, 'docs/domains/network/index.html'), 'utf8').catch(() => '');
  const start = networkGuide.indexOf('<h2 id="getting-started">');
  const end = networkGuide.indexOf('<h2', start + 1);
  const html = start >= 0 ? networkGuide.slice(start, end >= 0 ? end : undefined) : '';
  for (const [label, destination] of [
    ['Endpoint::create()', '/docs/reference/network/types/endpoint/#create'],
    ['accept()', '/docs/reference/network/types/tcplistener/#accept'],
  ]) {
    const localized = locale ? `/fr${destination}` : destination;
    if (!html.includes(`href="${localized}"><code>${label}</code></a>`))
      errors.push(`incorrect ${label} target in ${locale || 'en/'} Network getting started`);
  }
}
for (const file of await walk(chapters)) {
  const name = file.slice(chapters.length + 1).replace(/\.md$/, '');
  const translated = join(site, 'src/translations/fr/docs/domains/network', name === 'index' ? '' : name, 'index.md');
  const en = await readFile(file, 'utf8');
  const fr = await readFile(translated, 'utf8').catch(() => '');
  const blocks = (source, kind) => [...source.matchAll(new RegExp('```' + kind + '\\n([\\s\\S]*?)\\n```', 'g'))].map((match) => match[1]);
  if (blocks(en, 'toml').join('\n---\n') !== blocks(fr, 'toml').join('\n---\n') ||
      blocks(en, 'cpp').join('\n---\n') !== blocks(fr, 'cpp').join('\n---\n') ||
      blocks(en, 'console').join('\n---\n') !== blocks(fr, 'console').join('\n---\n'))
    errors.push(`Network source or transcript differs between languages: ${name}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`Network reference: ${inventory.symbols.length} public identities, ${pages.length} pages; ${checked.size} standalone examples and ${(evidence.projects || []).length} native project recorded`);
