import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const source = resolve(process.env.VIX_FILES_SOURCE_ROOT ?? resolve(site, '../../vix'));
const root = join(site, 'src/content/docs/reference/files');
const inventory = JSON.parse(await readFile(join(site, 'content/files-api-inventory.json'), 'utf8'));
const errors = [];
const stableTag = execFileSync('git', ['rev-parse', 'v3.0.2^{commit}'], { cwd: source, encoding: 'utf8' }).trim();
if (inventory.sourceRevision !== stableTag || inventory.version !== '3.0.2')
  errors.push('Files reference is not pinned to the published Vix 3.0.2 source');
const routes = new Set();
const names = new Set();
const accounted = new Set();
const expectedHeaders = ['Files', 'Path', 'File', 'Options', 'Errors', 'FileInfo', 'DirectoryIterator']
  .map(name => `vix/files/${name}.hpp`);

for (const header of expectedHeaders) {
  if (!inventory.headerSha256[header]) errors.push(`missing public header ${header}`);
}
if (Object.keys(inventory.headerSha256).sort().join() !== expectedHeaders.sort().join())
  errors.push('public header inventory differs from the seven installed Files headers');

for (const item of inventory.symbols) {
  const { qualifiedName, kind, route, declaration, sourceLocation, sourceRevision } = item;
  if (names.has(qualifiedName)) errors.push(`duplicate identity ${qualifiedName}`);
  names.add(qualifiedName);
  if (routes.has(route) && kind !== 'enumerator') errors.push(`duplicate canonical route ${route}`);
  routes.add(route);
  if (sourceRevision !== inventory.sourceRevision) errors.push(`stale revision ${qualifiedName}`);
  if (!item.description?.trim() && !['constructor', 'operator'].includes(kind))
    errors.push(`missing contract description ${qualifiedName}`);
  if (!sourceLocation?.includes(':')) errors.push(`missing source location ${qualifiedName}`);
  if (!route.startsWith('/docs/reference/files/')) errors.push(`invalid route ${route}`);
  const pathRoute = route.split('#')[0];
  const file = join(root, pathRoute.slice('/docs/reference/files/'.length), 'index.md');
  accounted.add(file);
  const markdown = await readFile(file, 'utf8').catch(() => '');
  if (!markdown) errors.push(`missing reference page ${route}`);
  if (kind === 'enumerator') {
    if (!markdown.includes(`id="${route.split('#')[1]}"`)) errors.push(`missing enum value anchor ${route}`);
  } else {
    if (!markdown.includes(`# ${qualifiedName}`)) errors.push(`wrong page title ${qualifiedName}`);
    const typeName = kind === 'type' && declaration.match(/^class (\w+);$/)?.[1];
    const expandedType = typeName && markdown.includes(`class ${typeName}\n{`);
    const normalized = text => text.replace(/\s+/g, ' ').replace(/\{\s+\}/g, '{}').trim();
    const formattedDeclaration = [...markdown.matchAll(/```cpp\n([\s\S]*?)\n```/g)]
      .some(([, code]) => normalized(code).includes(normalized(declaration)));
    if (!markdown.includes(declaration) && !expandedType && !formattedDeclaration)
      errors.push(`stale declaration ${qualifiedName}`);
  }
  if (!markdown.includes(`/${inventory.sourceRevision}/domains/files/include/`))
    errors.push(`missing pinned source link ${qualifiedName}`);
}

async function walk(dir) {
  const paths = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) paths.push(...await walk(path));
    else if (entry.name.endsWith('.md')) paths.push(path);
  }
  return paths;
}
const indexPages = new Set(['index.md', 'functions/index.md', 'types/index.md', 'enums/index.md', 'errors/index.md'].map(path => join(root, path)));
const publishedPages = await walk(root);
for (const path of publishedPages) {
  if (!accounted.has(path) && !indexPages.has(path)) errors.push(`orphan reference page ${path}`);
}
const built = join(site, 'dist');
const filesGuide = await readFile(join(built, 'docs/domains/files/index.html'), 'utf8').catch(() => '');
const openingStart = filesGuide.indexOf('<h2 id="opening-files">');
const openingEnd = filesGuide.indexOf('<h2', openingStart + 1);
const opening = openingStart >= 0 ? filesGuide.slice(openingStart, openingEnd >= 0 ? openingEnd : undefined) : '';
for (const factory of ['existing', 'open_or_create', 'create_new', 'truncate_existing', 'create_or_truncate', 'append_existing', 'append_or_create']) {
  if (!opening.includes(`href="/docs/reference/files/types/openoptions/${factory}/"`))
    errors.push(`opening table does not link OpenOptions::${factory}`);
}
const openReference = await readFile(join(built, 'docs/reference/files/functions/open/index.html'), 'utf8').catch(() => '');
const openSignature = openReference.match(/<pre class="code-block"><code class="language-cpp">([\s\S]*?)<\/code><\/pre>/)?.[1] ?? '';
for (const target of ['/docs/standard/results/', '/docs/reference/files/types/file/', '/docs/reference/files/types/path/', '/docs/reference/files/types/openoptions/']) {
  if (!openSignature.includes(`href="${target}"`)) errors.push(`open() signature does not link ${target}`);
}
for (const type of ['file', 'directoryiterator']) {
  const html = await readFile(join(built, `docs/reference/files/types/${type}/index.html`), 'utf8').catch(() => '');
  if (!html.includes(`href="/docs/reference/files/types/${type}/close/"`))
    errors.push(`wrong ${type}::close navigation`);
}
for (const type of ['openoptions', 'writeoptions', 'copyoptions']) {
  const html = await readFile(join(built, `docs/reference/files/types/${type}/index.html`), 'utf8').catch(() => '');
  if (!html.includes(`href="/docs/reference/files/types/${type}/create_new/"`))
    errors.push(`wrong ${type}::create_new navigation`);
}
for (const operation of ['copy_file', 'remove_tree', 'open']) {
  const page = await readFile(join(root, 'functions', operation, 'index.md'), 'utf8');
  if (!page.includes('class="technical-table version-history-table"') ||
      !page.includes('<td>3.0.0</td>') || !page.includes('<td>3.0.1</td>') ||
      page.includes('### Vix 3.0.0') || page.includes('### Vix 3.0.1'))
    errors.push(`missing version-history table for ${operation}`);
  if (/current providers do not|current POSIX provider uses path-based recursion|current `open\(\)` call does not set `O_CLOEXEC`/.test(page))
    errors.push(`stale current-version defect claim for ${operation}`);
}
const search = JSON.parse(await readFile(join(built, 'search-index.json'), 'utf8'));
const referenceRoutes = search.filter(page => page.route.startsWith('/docs/reference/files/'));
if (referenceRoutes.length !== publishedPages.length) errors.push(`search indexes ${referenceRoutes.length} of ${publishedPages.length} Files reference pages`);
const sitemap = await readFile(join(built, 'sitemap.xml'), 'utf8');
for (const page of referenceRoutes) {
  if (!sitemap.includes(`https://vixcpp.com${page.route}</loc>`)) errors.push(`sitemap omits ${page.route}`);
}
const examples = JSON.parse(await readFile(join(site, 'content/validation/files-examples.json'), 'utf8'));
// Earlier direct-compiler evidence and current stable-CLI evidence have separate
// source identities. Do not attribute one run to the other revision.
if (!/^[0-9a-f]{40}$/.test(examples.sourceRevision)) errors.push('invalid example evidence source revision');
if (examples.stableCliVersion !== 'vix 3.0.2' || examples.stableSourceRevision !== inventory.sourceRevision)
  errors.push('Files examples lack stable Vix 3.0.2 execution evidence');
if (inventory.symbols.some(item => item.exampleCoverage?.some(record => record.sourceRevision !== examples.sourceRevision)))
  errors.push('example coverage is misattributed to the current Files source revision');
const filesChapters = join(site, 'src/content/docs/domains/files');
let cppBlocks = 0;
for (const entry of await readdir(filesChapters)) {
  if (!entry.endsWith('.md')) continue;
  const sourceText = await readFile(join(filesChapters, entry), 'utf8');
  const blocks = [...sourceText.matchAll(/```cpp\n([\s\S]*?)\n```/g)];
  cppBlocks += blocks.length;
  for (const [index, match] of blocks.entries()) {
    const code = match[1];
    const record = examples.records.find(item => item.page === entry.slice(0, -3) && item.block === index + 1);
    if (!record) { errors.push(`unclassified example ${entry}:${index + 1}`); continue; }
    const hash = createHash('sha256').update(code).digest('hex');
    if (hash !== record.sha256) errors.push(`example changed after validation ${entry}:${index + 1}`);
    if (record.kind === 'standalone-program' && (record.directCompileExit !== 0 || record.directRunExit !== 0 || record.nativeRunExit !== 0))
      errors.push(`program not fully validated ${entry}:${index + 1}`);
    if (record.kind === 'standalone-program') {
      if (!record.stableCompiledViaCli || record.stableRunExit !== 0 || record.stableStdout !== record.nativeStdout)
        errors.push(`program lacks matching stable Vix 3.0.2 execution ${entry}:${index + 1}`);
      const after = sourceText.slice(match.index + match[0].length);
      const transcript = after.match(/^\n\n```console\n([\s\S]*?)\n```/);
      const lines = [...(record.setupCommands ?? []).map(command => `$ ${command}`), `$ ${record.nativeCommand}`];
      if (record.nativeStdout) lines.push(...record.nativeStdout.trimEnd().split('\n'));
      if (!transcript || transcript[1] !== lines.join('\n'))
        errors.push(`missing or stale observed terminal transcript ${entry}:${index + 1}`);
      if (!record.nativeCommand?.startsWith('vix main.cpp'))
        errors.push(`example did not use direct Vix invocation ${entry}:${index + 1}`);
    }
    if (/<iostream>|std::cout|std::cerr|std::cin/.test(code))
      errors.push(`example uses an unnecessary iostream primitive ${entry}:${index + 1}`);
    if (record.kind === 'compilable-function' && record.directCompileExit !== 0)
      errors.push(`function example does not compile ${entry}:${index + 1}`);
  }
}
if (cppBlocks !== examples.records.length) errors.push(`example inventory has ${examples.records.length} records for ${cppBlocks} code blocks`);

if (await stat(join(source, '.git')).catch(() => null)) {
  const pinned = path => execFileSync('git', ['show', `${inventory.sourceRevision}:${path}`],
    { cwd: source, encoding: 'buffer' });
  for (const [header, recorded] of Object.entries(inventory.headerSha256)) {
    const actual = createHash('sha256').update(pinned(`domains/files/include/${header}`)).digest('hex');
    if (actual !== recorded) errors.push(`public header changed: ${header}`);
  }
  for (const item of inventory.symbols) {
    const [path, rawLine] = item.sourceLocation.split(':');
    const sourceLines = pinned(path).toString('utf8').split('\n');
    const line = sourceLines[Number(rawLine) - 1] ?? '';
    const tail = item.qualifiedName.split('::').at(-1);
    if (!line.includes(tail)) errors.push(`incorrect source line ${item.qualifiedName}: ${item.sourceLocation}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
const kinds = Object.fromEntries([...new Set(inventory.symbols.map(item => item.kind))].sort().map(kind => [kind, inventory.symbols.filter(item => item.kind === kind).length]));
console.log(`Files reference: ${inventory.symbols.length} public identities accounted for, ${publishedPages.length} pages in search and sitemap; kinds ${JSON.stringify(kinds)}`);
