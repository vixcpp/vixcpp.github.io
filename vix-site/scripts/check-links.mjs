import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
const out = resolve(import.meta.dirname, '../dist');
const root = resolve(import.meta.dirname, '..');
const broken = [];
const migrations = await Promise.all(['standard', 'domain'].map(async (kind) =>
  JSON.parse(await readFile(join(root, `content/${kind}-route-migration.json`), 'utf8'))));
const oldChapters = new Map(migrations.flatMap((migration) => migration.routes.flatMap((entry) =>
  ['', '/fr'].map((prefix) => [
    `${prefix}${entry.source}`,
    { destination: `${prefix}${entry.destination.split('#')[0]}`, fragments: entry.fragments },
  ]))));
const fileChecks = new Map();
const htmlChecks = new Map();
const exists = (path) => {
  if (!fileChecks.has(path)) fileChecks.set(path, stat(path).then(() => true, () => false));
  return fileChecks.get(path);
};
const htmlFor = (path) => {
  if (!htmlChecks.has(path)) htmlChecks.set(path, readFile(path, 'utf8').catch(() => ''));
  return htmlChecks.get(path);
};
async function walk(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) await walk(path);
    else if (item.name.endsWith('.html')) {
      const html = await htmlFor(path);
      const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
      const seenIds = new Set();
      for (const id of ids) {
        if (seenIds.has(id)) broken.push(`${relative(out, path)} -> duplicate anchor #${id}`);
        seenIds.add(id);
      }
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
      if (!title?.trim() || /(?:`|\*\*)/.test(title))
        broken.push(`${relative(out, path)} -> missing title or Markdown formatting in HTML title`);
      if (!/<h1(?:\s|>)/.test(html))
        broken.push(`${relative(out, path)} -> missing primary heading`);
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
      if (!canonical || !canonical[1].startsWith('https://vixcpp.com/'))
        broken.push(`${relative(out, path)} -> invalid canonical URL`);
      for (const match of html.matchAll(/(?:href|src)="(https?:\/\/(?:localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(?::\d+)?(?:\/[^\"]*)?)"/gi))
        broken.push(`${relative(out, path)} -> local-only navigation URL ${match[1]}`);
      for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
        const url = match[1].split(/[?#]/, 1)[0];
        const target = join(out, decodeURIComponent(url));
        const candidates = url.endsWith('/') ? [join(target, 'index.html')] : [target, join(target, 'index.html')];
        if (!(await Promise.any(candidates.map(async candidate => {
          if (!await exists(candidate)) throw new Error('Missing target');
          return candidate;
        })).catch(() => null)))
          broken.push(`${relative(out, path)} -> ${url}`);
      }
      for (const match of html.matchAll(/href="((?:\/[^"#]*)?#([^"\s]+))"/g)) {
        const pathname = match[1].startsWith('/') ? match[1].split('#', 1)[0] : null;
        const fragment = decodeURIComponent(match[2]);
        const legacy = oldChapters.get(pathname);
        const target = pathname ? join(out, legacy?.destination || pathname, 'index.html') : path;
        const targetHtml = target === path ? html : await htmlFor(target);
        const targetId = legacy ? legacy.fragments[fragment] : fragment;
        if (!targetId || !targetHtml.includes(`id="${targetId}"`))
          broken.push(`${relative(out, path)} -> ${match[1]}`);
      }
    }
  }
}
await walk(out);
const coverage = JSON.parse(await readFile(join(root, 'content/coverage-inventory.json'), 'utf8'));
const coverageEntries = [...coverage.headers, ...coverage.commands, ...coverage.formats, ...coverage.diagnostics];
for (const entry of coverageEntries) {
  if (!coverage.depths[entry.depth]) broken.push(`coverage inventory -> unknown depth ${entry.depth}`);
  if (!(await stat(join(out, entry.route, 'index.html')).catch(() => null)))
    broken.push(`coverage inventory -> ${entry.route}`);
}
if (new Set(coverage.headers.map(entry => entry.header)).size !== coverage.headers.length)
  broken.push('coverage inventory -> duplicate header');
if (new Set(coverage.commands.map(entry => entry.command)).size !== coverage.commands.length)
  broken.push('coverage inventory -> duplicate command');
if (new Set(coverage.diagnostics.map(entry => entry.code)).size !== coverage.diagnostics.length)
  broken.push('coverage inventory -> duplicate diagnostic code');
const sitemap = await readFile(join(out, 'sitemap.xml'), 'utf8');
if (sitemap.includes('vixcpp.comdocs') || sitemap.includes('vixcpp.comlearn'))
  broken.push('sitemap.xml -> malformed absolute URL');
if (broken.length) { console.error(broken.join('\n')); process.exit(1); }
console.log('Internal links and asset paths resolve');
