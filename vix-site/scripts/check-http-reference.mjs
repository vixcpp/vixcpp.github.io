import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const source = resolve(process.env.VIX_HTTP_SOURCE_ROOT ?? resolve(site, '../../vix'));
const inventory = JSON.parse(await readFile(join(site, 'content/http-api-inventory.json'), 'utf8'));
const evidence = JSON.parse(await readFile(join(site, 'content/validation/http-examples.json'), 'utf8'));
const reference = join(site, 'src/content/docs/reference/http');
const chapters = join(site, 'src/content/docs/domains/http');
const errors = [];
const sha = (value) => createHash('sha256').update(value).digest('hex');
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: source, encoding: 'utf8' }).trim();
if (revision !== inventory.sourceRevision || revision !== evidence.sourceRevision) errors.push('audited HTTP source revision moved');
for (const [header, digest] of Object.entries(inventory.headerSha256)) {
  const bytes = await readFile(join(source, 'domains/http/include', header));
  if (sha(bytes) !== digest) errors.push(`public header changed: ${header}`);
}
const kinds = { type: 11, member: 66, function: 7, error: 5 };
for (const [kind, count] of Object.entries(kinds))
  if (inventory.symbols.filter((item) => item.kind === kind).length !== count) errors.push(`unexpected ${kind} inventory`);
const body = await readFile(join(source, 'domains/http/include/vix/http/Http.hpp'), 'utf8');
const declared = [...body.matchAll(/inline constexpr auto (\w+) = vix::ErrorIdentity::define<"vix\.http">\((\d+)\);/g)]
  .map((match) => `${match[1]}:${match[2]}`).sort();
const indexed = inventory.symbols.filter((item) => item.kind === 'error').map((item) => {
  const match = item.declaration.match(/auto (\w+) = vix::ErrorIdentity::define<"vix\.http">\((\d+)\);/);
  return match ? `${match[1]}:${match[2]}` : '?';
}).sort();
if (declared.join() !== indexed.join()) errors.push('HTTP error identities differ from public header');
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
  if (!item.route.startsWith('/docs/reference/http/')) errors.push(`bad route: ${item.route}`);
  const [route, anchor] = item.route.split('#');
  const local = join(reference, route.slice('/docs/reference/http/'.length), 'index.md');
  const markdown = await readFile(local, 'utf8').catch(() => '');
  if (!markdown.includes(`/${revision}/domains/http/include/${item.header}`)) errors.push(`missing pinned declaration: ${item.route}`);
  if (anchor) {
    const html = await readFile(join(site, 'dist', route.slice(1), 'index.html'), 'utf8').catch(() => '');
    if (!html.includes(`id="${anchor}"`)) errors.push(`missing member anchor: ${item.route}`);
  }
}
const pages = await walk(reference);
const search = JSON.parse(await readFile(join(site, 'dist/search-index.json'), 'utf8'));
const routes = search.filter((item) => item.route.startsWith('/docs/reference/http/'));
if (pages.length !== 27 || routes.length !== pages.length) errors.push('HTTP reference search coverage incomplete');
const sitemap = await readFile(join(site, 'dist/sitemap.xml'), 'utf8');
for (const item of routes) if (!sitemap.includes(`https://vixcpp.com${item.route}</loc>`)) errors.push(`missing sitemap route: ${item.route}`);
for (const file of await walk(chapters)) {
  const markdown = await readFile(file, 'utf8');
  if (/\/home\/|\/tmp\/|localhost|std::cout|std::cin|<iostream>|TODO|FIXME|BEGIN PRIVATE KEY/.test(markdown))
    errors.push(`nonportable public content: ${file}`);
  if (!markdown.includes('## Source code') || !markdown.includes('## Related documentation') ||
      !markdown.includes('## Specifications and external references')) errors.push(`missing closing references: ${file}`);
}
for (const record of evidence.records) {
  const example = await readFile(join(site, 'src/content/docs', record.page), 'utf8');
  for (const [label, digest] of Object.entries(record.blocks)) {
    let value;
    if (['receiver', 'sender', 'invalid'].includes(label)) {
      const output = label === 'receiver' ?
        (record.project === 'http-stream' ? 'receiver target: /sample body bytes: 0' : 'receiver target: /sample') :
        label === 'sender' ?
        (record.project === 'http-stream' ? 'sender body: OK' : 'sender status: 200 body: OK') :
        'invalid request: missing Host';
      value = `$ vix run ${record.project} --quiet --diagnostics=off -- ${label}\n${output}`;
      if (!example.includes(value)) value = null;
    } else {
      const lang = label === 'vix.toml' ? 'toml' : label === 'src/main.cpp' ? 'cpp' : 'text';
      const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const match = example.match(new RegExp(`\\*\\*${escaped}\\*\\*\\n\\n\`\`\`${lang}\\n([\\s\\S]*?)\\n\`\`\``));
      value = match?.[1];
    }
    if (!value || sha(value) !== digest) errors.push(`HTTP example changed after execution: ${record.page} ${label}`);
  }
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`HTTP reference: ${inventory.symbols.length} public identities, ${pages.length} pages; ${evidence.records.length} compiled examples recorded`);
