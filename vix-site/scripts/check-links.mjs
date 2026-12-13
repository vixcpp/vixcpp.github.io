import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, join, relative } from 'node:path';
const out = resolve(import.meta.dirname, '../dist');
const broken = [];
async function walk(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) await walk(path);
    else if (item.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      const canonical = html.match(/<link rel="canonical" href="([^"]+)"/);
      if (!canonical || !canonical[1].startsWith('https://vixcpp.com/'))
        broken.push(`${relative(out, path)} -> invalid canonical URL`);
      for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
        const url = match[1].split(/[?#]/, 1)[0];
        const target = join(out, decodeURIComponent(url));
        const candidates = url.endsWith('/') ? [join(target, 'index.html')] : [target, join(target, 'index.html')];
        if (!(await Promise.any(candidates.map(async candidate => { await stat(candidate); return candidate; })).catch(() => null)))
          broken.push(`${relative(out, path)} -> ${url}`);
      }
    }
  }
}
await walk(out);
const sitemap = await readFile(join(out, 'sitemap.xml'), 'utf8');
if (sitemap.includes('vixcpp.comdocs') || sitemap.includes('vixcpp.comlearn'))
  broken.push('sitemap.xml -> malformed absolute URL');
if (broken.length) { console.error(broken.join('\n')); process.exit(1); }
console.log('Internal links and asset paths resolve');
