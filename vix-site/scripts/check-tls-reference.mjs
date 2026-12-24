import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const source = resolve(site, '../../vix');
const inventory = JSON.parse(await readFile(join(site, 'content/tls-api-inventory.json'), 'utf8'));
const evidence = JSON.parse(await readFile(join(site, 'content/validation/tls-examples.json'), 'utf8'));
const reference = join(site, 'src/content/docs/reference/tls');
const chapters = join(site, 'src/content/docs/domains/tls');
const errors = [];
const sha = (value) => createHash('sha256').update(value).digest('hex');
const revision = execFileSync('git', ['rev-parse', 'v3.0.2^{commit}'], { cwd: source, encoding: 'utf8' }).trim();
if (revision !== inventory.sourceRevision || revision !== evidence.sourceRevision) errors.push('documented TLS release revision differs from the stable tag');
for (const [header, digest] of Object.entries(inventory.headerSha256)) {
  const bytes = execFileSync('git', ['show', `${revision}:domains/tls/include/${header}`], { cwd: source });
  if (sha(bytes) !== digest) errors.push(`stable public header differs: ${header}`);
}
const kinds = { type: 6, member: 34, enum: 2, enumerator: 4, error: 11 };
for (const [kind, count] of Object.entries(kinds))
  if (inventory.symbols.filter((item) => item.kind === kind).length !== count) errors.push(`unexpected ${kind} inventory`);
const body = await readFile(join(source, 'domains/tls/include/vix/tls/Errors.hpp'), 'utf8');
const declared = [...body.matchAll(/inline constexpr auto (\w+) = vix::ErrorIdentity::define<"vix\.tls">\((\d+)\);/g)]
  .map((match) => `${match[1]}:${match[2]}`).sort();
const indexed = inventory.symbols.filter((item) => item.kind === 'error').map((item) => {
  const match = item.declaration.match(/auto (\w+) = vix::ErrorIdentity::define<"vix\.tls">\((\d+)\);/);
  return match ? `${match[1]}:${match[2]}` : '?';
}).sort();
if (declared.join() !== indexed.join()) errors.push('TLS error identities differ from source');

async function walk(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path));
    else if (entry.name.endsWith('.md')) files.push(path);
  }
  return files;
}
const identities = new Set();
for (const item of inventory.symbols) {
  if (identities.has(item.qualifiedName)) errors.push(`duplicate symbol: ${item.qualifiedName}`);
  identities.add(item.qualifiedName);
  if (item.sourceRevision !== revision || !item.description || !item.declaration) errors.push(`incomplete symbol: ${item.qualifiedName}`);
  if (!item.route.startsWith('/docs/reference/tls/')) errors.push(`bad route: ${item.route}`);
  const [route, anchor] = item.route.split('#');
  const local = join(reference, route.slice('/docs/reference/tls/'.length), 'index.md');
  const markdown = await readFile(local, 'utf8').catch(() => '');
  if (!markdown.includes(`/${revision}/domains/tls/include/${item.header}`)) errors.push(`missing pinned declaration: ${item.route}`);
  if (anchor) {
    const html = await readFile(join(site, 'dist', route.slice(1), 'index.html'), 'utf8').catch(() => '');
    if (!html.includes(`id="${anchor}"`)) errors.push(`missing member anchor: ${item.route}`);
  }
}
const pages = await walk(reference);
const search = JSON.parse(await readFile(join(site, 'dist/search-index.json'), 'utf8'));
const routes = search.filter((item) => item.route.startsWith('/docs/reference/tls/'));
if (pages.length !== 23 || routes.length !== pages.length) errors.push('TLS reference search coverage incomplete');
const sitemap = await readFile(join(site, 'dist/sitemap.xml'), 'utf8');
for (const item of routes) if (!sitemap.includes(`https://vixcpp.com${item.route}</loc>`)) errors.push(`missing sitemap route: ${item.route}`);
for (const file of await walk(chapters)) {
  const markdown = await readFile(file, 'utf8');
  if (/\/home\/|\/tmp\/|localhost|std::cout|std::cin|<iostream>|TODO|FIXME|BEGIN PRIVATE KEY/.test(markdown))
    errors.push(`nonportable public content: ${file}`);
  if (!markdown.includes('## Source code') || !markdown.includes('## Related documentation') ||
      !markdown.includes('## Specifications and external references')) errors.push(`missing closing references: ${file}`);
}
const example = await readFile(join(chapters, 'getting-started.md'), 'utf8');
for (const [label, lang] of [['vix.toml','toml'], ['src/main.cpp','cpp'], ['certs/ca.cnf','text'], ['certs/server.cnf','text'], ['certs/server.ext','text']]) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = example.match(new RegExp(`\\*\\*${escaped}\\*\\*\\n\\n\`\`\`${lang}\\n([\\s\\S]*?)\\n\`\`\``));
  if (!match || sha(match[1]) !== evidence.blocks[label]) errors.push(`TLS example block changed after execution: ${label}`);
}
for (const [name, transcript] of Object.entries({
  receiver: '$ vix run tls-peer --quiet --diagnostics=off -- receiver\nreceiver received: sample',
  sender: '$ vix run tls-peer --quiet --diagnostics=off -- sender\nsender received: ack',
  mismatch: '$ vix run tls-peer --quiet --diagnostics=off -- sender wrong.example\nhandshake rejected: peer identity mismatch\nprogram exited with status 9',
})) {
  if (!example.includes(transcript) || sha(transcript) !== evidence.blocks[name]) errors.push(`TLS transcript changed: ${name}`);
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`TLS reference: ${inventory.symbols.length} public identities, ${pages.length} pages; authenticated example recorded`);
