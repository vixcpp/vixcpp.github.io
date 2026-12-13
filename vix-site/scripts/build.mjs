import { readFile, writeFile, mkdir, readdir, cp, rm } from 'node:fs/promises';
import { resolve, relative, dirname, join, extname } from 'node:path';
import { marked } from 'marked';
import { renderDownloads } from './downloads.mjs';

const root = resolve(import.meta.dirname, '..');
const pagesRoot = join(root, 'content/pages');
const out = join(root, 'dist');
const origin = 'https://vixcpp.com';

const sections = [
  ['Learn', '/learn/'], ['Documentation', '/docs/'], ['Engineering', '/engineering/'],
  ['Downloads', '/downloads/'], ['Community', '/community/'], ['News', '/news/'],
];
const docGroups = [
  ['Start', [['Overview', '/docs/'], ['Installation', '/docs/installation/'], ['First program', '/learn/first-program/'], ['First project', '/learn/first-project/']]],
  ['Platform', [['Standard', '/docs/standard/'], ['Domains', '/docs/domains/'], ['Toolchain', '/docs/toolchain/'], ['Reference', '/docs/reference/'], ['Specifications', '/docs/specifications/'], ['Diagnostics', '/docs/diagnostics/']]],
  ['Workflows', [['Commands', '/docs/toolchain/commands/'], ['Manifests', '/docs/toolchain/manifests/'], ['Dependencies', '/docs/toolchain/dependencies/'], ['Registry', '/docs/toolchain/registry/'], ['Plugins', '/docs/toolchain/plugins/'], ['Platform support', '/docs/platforms/']]],
];
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const plain = value => value.replace(/```[\s\S]*?```/g, ' ').replace(/!?\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/<[^>]*>/g, ' ').replace(/[#*`_>|]/g, ' ').replace(/\s+/g, ' ').trim();

async function walk(dir) {
  const found = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) found.push(...await walk(path));
    else if (extname(path) === '.md') found.push(path);
  }
  return found.sort();
}
function routeOf(file) {
  let path = relative(pagesRoot, file).replaceAll('\\', '/').replace(/\.md$/, '');
  path = path.replace(/(^|\/)index$/, '');
  return path ? `/${path.replace(/\/$/, '')}/` : '/';
}
function links(current) {
  return sections.map(([label, href]) => `<a href="${href}"${current === href || (href !== '/' && current.startsWith(href)) ? ' aria-current="page"' : ''}>${label}</a>`).join('');
}
function sidebar(current) {
  return `<aside class="sidebar" aria-label="Documentation sections"><div class="sidebar-inner">${docGroups.map(([group, items]) => `<div class="sidebar-group"><h2>${group}</h2>${items.map(([label, href]) => `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</div>`).join('')}</div></aside>`;
}
function shell({ route, title, description, body, isDocs = false, isHome = false, isDownloads = false }) {
  const fullTitle = title === 'Vix' ? 'Vix — C++ programming platform' : `${title} | Vix`;
  const canonical = `${origin}${route}`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin}/assets/vix-logo.svg"><link rel="icon" type="image/svg+xml" href="/assets/vix-logo.svg"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="masthead wrap"><a class="brand" href="/" aria-label="Vix home"><img src="/assets/vix-logo.svg" alt="" width="42" height="30"><span>Vix</span></a><div class="mast-actions"><a href="https://registry.vixcpp.com">Registry<span aria-hidden="true"> ↗</span></a><a href="https://github.com/vixcpp/vix">GitHub<span aria-hidden="true"> ↗</span></a><button id="theme-toggle" type="button" aria-label="Toggle color theme">Theme</button></div></div><nav class="main-nav" aria-label="Main navigation"><div class="wrap nav-inner">${links(route)}</div></nav></header>
<div class="page-shell wrap ${isDocs ? 'with-sidebar' : ''}">${isDocs ? sidebar(route) : ''}<main id="main" class="content ${isHome ? 'home' : ''}${isDownloads ? ' downloads' : ''}">${body}</main></div>
<footer class="site-footer"><div class="wrap"><p>Vix is a C++ programming platform. Documentation describes the supported contract and its limits.</p><nav aria-label="Footer"><a href="/docs/">Documentation</a><a href="/downloads/">Downloads</a><a href="/community/">Community</a><a href="https://registry.vixcpp.com">Registry</a><a href="https://github.com/vixcpp/vix/blob/next/LICENSE">License</a></nav></div></footer></body></html>`;
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'public'), out, { recursive: true });
const pages = [];
for (const file of await walk(pagesRoot)) {
  const route = routeOf(file);
  const source = await readFile(file, 'utf8');
  const title = source.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (!title) throw new Error(`Missing first-level heading: ${file}`);
  const description = plain(source.replace(/^#\s+.+$/m, '')).slice(0, 180);
  const isDocs = route.startsWith('/docs/');
  let body = marked.parse(source, { gfm: true });
  if (route === '/') {
    const [intro, ...following] = source.split('<!-- home-split -->');
    body = `<div class="home-hero"><div class="hero-copy">${marked.parse(intro, { gfm: true })}</div><img src="/assets/vix-logo.svg" alt="Official Vix fox" width="300" height="215"></div>${marked.parse(following.join(''), { gfm: true })}`;
  }
  if (route === '/downloads/') {
    const downloads = await renderDownloads(root);
    body += downloads.html;
    await mkdir(join(out, 'downloads'), { recursive: true });
    await writeFile(join(out, 'downloads/index.json'), `${JSON.stringify(downloads.index, null, 2)}\n`);
  }
  const html = shell({ route, title, description, body: `<article class="prose">${body}</article>`, isDocs, isHome: route === '/', isDownloads: route === '/downloads/' });
  const target = join(out, route.slice(1), 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  pages.push({ route, title, description, text: plain(source).slice(0, 20000) });
}
await writeFile(join(out, 'search-index.json'), JSON.stringify(pages.filter(p => p.route.startsWith('/docs/') || p.route.startsWith('/learn/'))));
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${origin}${p.route}</loc></url>`).join('')}</urlset>`);
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
await writeFile(join(out, '404.html'), shell({ route: '/404/', title: 'Page not found', description: 'The requested Vix page does not exist.', body: '<article class="prose"><h1>Page not found</h1><p>The address may have changed. Start at the <a href="/docs/">documentation</a> or <a href="/">home page</a>.</p></article>' }));
console.log(`Built ${pages.length} pages`);
