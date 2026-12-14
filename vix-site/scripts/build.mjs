import { readFile, writeFile, mkdir, readdir, cp, rm } from 'node:fs/promises';
import { resolve, relative, dirname, join, extname } from 'node:path';
import { Marked } from 'marked';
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
  ['Getting started', [
    ['Overview', '/docs/'], ['Installation', '/docs/installation/'],
    ['First program', '/learn/first-program/'], ['First project', '/learn/first-project/'],
  ]],
  ['Standard', [
    ['Overview', '/docs/standard/'], ['Results and errors', '/docs/standard/results-errors/'],
    ['Completion and cancellation', '/docs/standard/completion-cancellation/'],
    ['Time and deadlines', '/docs/standard/time/'], ['Input and output', '/docs/standard/input-output/'],
    ['Arguments', '/docs/standard/arguments/'],
  ]],
  ['Domains', [
    ['Overview', '/docs/domains/'], ['Files', '/docs/domains/files/'],
    ['Process', '/docs/domains/process/'], ['Network', '/docs/domains/network/'],
    ['Concurrency', '/docs/domains/concurrency/'], ['TLS', '/docs/domains/tls/'],
    ['HTTP', '/docs/domains/http/'],
  ]],
  ['Toolchain', [
    ['Overview', '/docs/toolchain/'], ['Build system', '/docs/toolchain/build-system/'],
    ['Commands', '/docs/toolchain/commands/', [
      'new', 'init', 'build', 'run', 'dev', 'test', 'fmt', 'add', 'remove',
      'install', 'update', 'publish', 'plugin', 'upgrade',
    ].map(command => [command, `/docs/toolchain/commands/${command}/`])],
    ['Project and package files', '/docs/toolchain/manifests/', [
      ['vix.toml', '/docs/toolchain/manifests/vix-toml/'],
      ['vix.lock', '/docs/toolchain/manifests/vix-lock/'],
      ['vix.package.toml', '/docs/toolchain/manifests/vix-package-toml/'],
      ['vix.plugin.toml', '/docs/toolchain/manifests/vix-plugin-toml/'],
      ['registries.toml', '/docs/toolchain/manifests/registries-toml/'],
      ['publishing.toml', '/docs/toolchain/manifests/publishing-toml/'],
    ]],
    ['Dependencies', '/docs/toolchain/dependencies/'], ['Registry', '/docs/toolchain/registry/'],
    ['Plugins', '/docs/toolchain/plugins/'], ['Diagnostics', '/docs/diagnostics/'],
    ['Platform support', '/docs/platforms/'],
  ]],
  ['Specifications', [['Overview', '/docs/specifications/'], ['Reference', '/docs/reference/', [
    ['Coverage inventory', '/docs/reference/coverage/'],
  ]]]],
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
function docItems(available) {
  return docGroups.map(([group, entries]) => [group, entries.map(([label, href, children]) => [
    label, href, (children || (href === '/docs/diagnostics/' ?
      [...available].filter(path => /^\/docs\/diagnostics\/[A-Z]\d{4}\/$/.test(path))
        .sort().map(path => [path.split('/')[3], path]) : []))
      .filter(([, childHref]) => available.has(childHref)),
  ]).filter(([, href, children]) => available.has(href) || children.length)]);
}
function sidebar(current, available) {
  const groups = docItems(available);
  const item = ([label, href, children]) => {
    const own = available.has(href) ? `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${esc(label)}</a>` : '';
    if (!children.length) return own;
    return `<div class="sidebar-section">${own}<details${current === href || children.some(([, path]) => path === current) ? ' open' : ''}><summary aria-label="Browse ${esc(label)} pages">Pages</summary><div class="sidebar-children">${children.map(([name, path]) => `<a href="${path}"${current === path ? ' aria-current="page"' : ''}>${esc(name)}</a>`).join('')}</div></details></div>`;
  };
  return `<aside class="sidebar" aria-label="Documentation sections"><div class="sidebar-inner"><label for="docs-search">Search documentation</label><input id="docs-search" type="search" placeholder="Search documentation" autocomplete="off"><ul id="search-results" class="search-results" aria-live="polite"></ul>${groups.map(([group, items]) => `<details class="sidebar-group"${items.some(([, href, children]) => current === href || children.some(([, path]) => path === current)) ? ' open' : ''}><summary>${esc(group)}</summary><nav aria-label="${esc(group)}">${items.map(item).join('')}</nav></details>`).join('')}</div></aside>`;
}
function shell({ route, title, description, body, available, toc = [], neighbors = [], isDocs = false, isHome = false, isDownloads = false }) {
  const fullTitle = title === 'Vix.cpp' ? 'Vix.cpp — C++ programming platform' : `${title} | Vix.cpp`;
  const canonical = `${origin}${route}`;
  const tocHtml = toc.length ? `<aside class="page-toc" aria-label="On this page"><div class="toc-inner"><h2>On this page</h2><nav>${toc.map(({ id, label, depth }) => `<a class="toc-depth-${depth}" href="#${esc(id)}">${esc(label)}</a>`).join('')}</nav></div></aside>` : '';
  const neighborsHtml = isDocs && neighbors.length ? `<nav class="page-neighbors" aria-label="Documentation navigation">${neighbors.map(([label, target, direction]) => `<a href="${target}"><small>${direction}</small>${esc(label)}</a>`).join('')}</nav>` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin}/assets/vix-logo.svg"><link rel="icon" type="image/svg+xml" href="/assets/vix-logo.svg"><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="masthead wrap"><a class="brand" href="/" aria-label="Vix.cpp home"><img src="/assets/vix-logo.svg" alt="" width="42" height="30"><span>Vix.cpp</span></a><div class="mast-actions"><a href="https://registry.vixcpp.com">Registry<span aria-hidden="true"> ↗</span></a><a href="https://github.com/vixcpp/vix">GitHub<span aria-hidden="true"> ↗</span></a><button id="theme-toggle" type="button" aria-label="Toggle color theme">Theme</button></div></div><nav class="main-nav" aria-label="Main navigation"><div class="wrap nav-inner">${links(route)}</div></nav></header>
<div class="page-shell wrap ${isDocs ? 'with-sidebar' : ''}">${isDocs ? sidebar(route, available) : ''}<main id="main" class="content ${isHome ? 'home' : ''}${isDownloads ? ' downloads' : ''}"><article class="prose">${body}</article>${neighborsHtml}</main>${isDocs ? tocHtml : ''}</div>
<footer class="site-footer"><div class="wrap"><p>Vix.cpp is a C++ programming platform. Documentation describes the supported contract and its limits.</p><nav aria-label="Footer"><a href="/docs/">Documentation</a><a href="/downloads/">Downloads</a><a href="/community/">Community</a><a href="https://registry.vixcpp.com">Registry</a><a href="https://github.com/vixcpp/vix/blob/main/LICENSE">License</a></nav></div></footer></body></html>`;
}

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, 'public'), out, { recursive: true });
const pageFiles = await walk(pagesRoot);
const available = new Set(pageFiles.map(routeOf));
const coverage = JSON.parse(await readFile(join(root, 'content/coverage-inventory.json'), 'utf8'));
const diagnosticFiles = pageFiles.filter(file => /^\/docs\/diagnostics\/[A-Z]\d{4}\/$/.test(routeOf(file)));
const diagnosticGroups = new Map();
for (const file of diagnosticFiles) {
  const path = routeOf(file);
  const title = (await readFile(file, 'utf8')).match(/^#\s+(.+)$/m)?.[1];
  const code = path.split('/')[3];
  if (!title) throw new Error(`Missing diagnostic title: ${path}`);
  const category = code[0];
  if (!diagnosticGroups.has(category)) diagnosticGroups.set(category, []);
  diagnosticGroups.get(category).push({ code, path, title: title.replace(/^\w{5}\s+[—-]\s+/, '') });
}
const docSequence = docItems(available).flatMap(([, items]) => items.flatMap(([label, href, children]) => [
  ...(available.has(href) ? [[label, href]] : []), ...children,
]));
const pages = [];
for (const file of pageFiles) {
  const route = routeOf(file);
  const source = await readFile(file, 'utf8');
  const title = source.match(/^#\s+(.+)$/m)?.[1]?.trim();
  if (!title) throw new Error(`Missing first-level heading: ${file}`);
  const description = plain(source.replace(/^#\s+.+$/m, '')).slice(0, 180);
  const isDocs = route.startsWith('/docs/') || route.startsWith('/learn/');
  const headings = [];
  const usedIds = new Map();
  const markdown = new Marked({ gfm: true, renderer: {
    heading({ tokens, depth }) {
      const html = this.parser.parseInline(tokens);
      const label = html.replace(/<[^>]+>/g, '').replaceAll('&amp;', '&').replaceAll('&lt;', '<').replaceAll('&gt;', '>');
      const base = label.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
      const count = usedIds.get(base) || 0;
      usedIds.set(base, count + 1);
      const id = count ? `${base}-${count + 1}` : base;
      if (depth === 2 || depth === 3) headings.push({ id, label, depth });
      return `<h${depth} id="${id}">${html}</h${depth}>`;
    },
  }});
  let body = markdown.parse(source);
  if (route === '/docs/diagnostics/') {
    const categoryNames = { C: 'Compilation', L: 'Linking', R: 'Runtime', B: 'Build',
      M: 'Manifest', P: 'Packages', G: 'Acquisition and Registry',
      T: 'Toolchain', A: 'Arguments' };
    body += [...diagnosticGroups].sort(([a], [b]) => 'CLRBMPGTA'.indexOf(a) - 'CLRBMPGTA'.indexOf(b))
      .map(([category, entries]) => `<section><h2>${categoryNames[category]}</h2><ul>${entries.sort((a, b) => a.code.localeCompare(b.code))
        .map(entry => `<li><a href="${entry.path}">${entry.code}</a> — ${esc(entry.title)}</li>`).join('')}</ul></section>`).join('');
  }
  if (route === '/docs/reference/coverage/') {
    const row = (name, href, depth) => `<tr><td><a href="${href}">${esc(name)}</a></td><td>${esc(depth)}</td></tr>`;
    const table = (entries, label) => `<section><h2>${label}</h2><table><thead><tr><th>Public surface</th><th>Documented depth</th></tr></thead><tbody>${entries.join('')}</tbody></table></section>`;
    body += `<p>Baseline: Vix.cpp ${esc(coverage.baseline.version)}, root commit <code>${esc(coverage.baseline.rootCommit)}</code>.</p>`;
    body += `<h2>Depth labels</h2><dl>${Object.entries(coverage.depths).map(([key, value]) => `<dt><code>${esc(key)}</code></dt><dd>${esc(value)}</dd>`).join('')}</dl>`;
    body += table(coverage.headers.map(entry => row(entry.header, entry.route, entry.depth)), `Public SDK headers (${coverage.headers.length})`);
    body += table(coverage.commands.map(entry => row(`vix ${entry.command}${entry.options.length ? ` · ${entry.options.join(', ')}` : ''}`, entry.route, entry.depth)), `CLI commands and discovered options (${coverage.commands.length})`);
    body += table(coverage.formats.map(entry => row(entry.file, entry.route, entry.depth)), `Configuration formats (${coverage.formats.length})`);
    body += table(coverage.diagnostics.map(entry => row(entry.code, entry.route, entry.depth)), `Diagnostic identities (${coverage.diagnostics.length})`);
  }
  if (route === '/') {
    const [intro, ...following] = source.split('<!-- home-split -->');
    body = `<div class="home-hero"><div class="hero-copy">${markdown.parse(intro)}</div><img src="/assets/vix-logo.svg" alt="Official Vix fox" width="300" height="215"></div>${markdown.parse(following.join(''))}`;
  }
  if (route === '/downloads/' || route === '/downloads/archive/') {
    const downloads = await renderDownloads(root);
    body += route === '/downloads/' ? downloads.html : downloads.archiveHtml;
    await mkdir(join(out, 'downloads'), { recursive: true });
    if (route === '/downloads/')
      await writeFile(join(out, 'downloads/index.json'), `${JSON.stringify(downloads.index, null, 2)}\n`);
    else {
      await mkdir(join(out, 'downloads/archive'), { recursive: true });
      await writeFile(join(out, 'downloads/archive/index.json'), `${JSON.stringify(downloads.archiveIndex, null, 2)}\n`);
    }
  }
  const position = docSequence.findIndex(([, href]) => href === route);
  const neighbors = position < 0 ? [] : [
    ...(position > 0 ? [[docSequence[position - 1][0], docSequence[position - 1][1], 'Previous']] : []),
    ...(position + 1 < docSequence.length ? [[docSequence[position + 1][0], docSequence[position + 1][1], 'Next']] : []),
  ];
  const html = shell({ route, title, description, body, available, toc: headings, neighbors, isDocs, isHome: route === '/', isDownloads: route.startsWith('/downloads/') });
  const target = join(out, route.slice(1), 'index.html');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  pages.push({ route, title, description, headings, text: plain(source).slice(0, 20000) });
}
await writeFile(join(out, 'search-index.json'), JSON.stringify(pages.filter(p => p.route.startsWith('/docs/') || p.route.startsWith('/learn/'))));
await writeFile(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(p => `<url><loc>${origin}${p.route}</loc></url>`).join('')}</urlset>`);
await writeFile(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
await writeFile(join(out, '404.html'), shell({ route: '/404/', title: 'Page not found', description: 'The requested Vix.cpp page does not exist.', body: '<h1>Page not found</h1><p>The address may have changed. Start at the <a href="/docs/">documentation</a> or <a href="/">home page</a>.</p>', available }));
console.log(`Built ${pages.length} pages`);
