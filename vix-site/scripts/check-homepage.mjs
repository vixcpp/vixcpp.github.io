import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { heroSource, heroTerminal, renderLatestRelease } from './homepage.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFile(join(root, path), 'utf8');
const html = await read('dist/index.html');
const css = await read('dist/assets/site.css');
const downloads = JSON.parse(await read('dist/downloads/index.json'));
const releases = JSON.parse(await read('content/releases.json'));
const search = JSON.parse(await read('dist/search-index.json'));
const sitemap = await read('dist/sitemap.xml');
const latest = downloads.latest_stable;

assert.ok(latest, 'Downloads must provide a verified stable release');
assert.equal(latest.tag, releases.releases.find((item) => !item.prerelease &&
  Number(item.tag.match(/^v(\d+)/)?.[1]) >= 3)?.tag);
assert.match(html, /A C\+\+ programming platform for native software development\./);
assert.match(html, /class="home-hero"/);
assert.match(html, /class="home-example"/);
assert.ok(heroSource.includes('return vix::print("Hello, Vix!") ? 0 : 1;'));
assert.equal(heroTerminal, '$ vix main.cpp\nHello, Vix!');
assert.match(html, /vix::[\s\S]*?print/);
assert.ok(html.includes('Hello, Vix!'));
assert.ok(html.includes('Illustrative output. The first run may also show build progress.'));
assert.ok(html.includes('Scroll the source code horizontally to read the full line.'));
assert.match(html, /<pre class="code-block" tabindex="0" aria-label="C\+\+ source; scroll horizontally on narrow screens">/);
assert.doesNotMatch(html.match(/<div class="home-hero">[\s\S]*?<section class="home-section/)?.[0] || '', /vix-logo\.svg/);
for (const href of ['/downloads/', '/learn/first-program/', '/docs/', '/docs/standard/',
  '/docs/domains/', '/docs/toolchain/', '/docs/toolchain/dependencies/'])
  assert.ok(html.includes(`href="${href}"`), `missing homepage link ${href}`);
for (const name of ['Command Line', 'Systems Programming', 'Networking', 'Cross-Platform Software'])
  assert.match(html, new RegExp(`<h3>${name}</h3>`));
assert.equal((html.match(/class="home-use-card"/g) || []).length, 4);
for (const domain of ['files', 'process', 'network', 'concurrency', 'tls', 'http'])
  assert.ok(html.includes(`href="/docs/domains/${domain}/"`), `missing ${domain} Domain`);
assert.ok(html.includes(`Vix ${latest.tag.slice(1)}`));
assert.ok(html.includes(`${latest.host_distributions.length} complete host archives for Linux, Windows, and macOS.`));
assert.ok(html.includes(`href="/releases/${latest.tag}/"`));
assert.ok(html.includes(`datetime="${latest.published_at.slice(0, 10)}"`));
assert.doesNotMatch(html, /Vix 3\.0\.0[^<]*latest|latest[^<]*Vix 3\.0\.0/i);
const future = renderLatestRelease({ tag: 'v3.1.0', published_at: '2027-04-15T12:00:00Z' },
  { 'v3.1.0': { type: 'Minor release', summary: 'Fixture release.' } });
assert.ok(future.includes('Vix 3.1.0') && future.includes('/releases/v3.1.0/') && future.includes('April 15, 2027'));
assert.throws(() => renderLatestRelease({ tag: 'v3.2.0-rc.1', published_at: '2027-08-01T00:00:00Z' }));
assert.doesNotMatch(html, /Registry (?:is live|is operational|is available to all users)/i);
assert.match(css, /\.home-hero \{ display: grid; grid-template-columns:/);
assert.match(css, /\.home-use-grid \{ display: grid; grid-template-columns: repeat\(2,/);
assert.match(css, /\.home-foundations, \.home-use-grid, \.home-workflow-grid, \.home-community-links \{ grid-template-columns: 1fr;/);
assert.ok(search.some((entry) => entry.route === '/releases/' && entry.text.includes(latest.tag.slice(1))));
assert.ok(sitemap.includes('<loc>https://vixcpp.com/</loc>'));
console.log(`Homepage: ${latest.tag}, C++ example, four use cases, six Domains, links, search and sitemap verified`);
