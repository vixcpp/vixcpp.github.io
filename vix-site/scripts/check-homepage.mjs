import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { heroSource, heroTerminal, renderLatestRelease } from './homepage.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFile(join(root, path), 'utf8');
const html = await read('dist/index.html');
const frenchHtml = await read('dist/fr/index.html');
const heroFixture = await read('content/validation/ui-components-home-hero/main.cpp');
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
assert.ok(heroSource.includes('const std::array<int, 4> values{1, 2, 3, 4};'));
assert.equal(heroSource + '\n', heroFixture);
assert.ok(heroSource.includes('return vix::print("Total:", total) ? 0 : 1;'));
assert.doesNotMatch(heroSource, /vix::Result|vix::ErrorIdentity/);
assert.equal(heroTerminal, '$ vix main.cpp\nTotal: 10');
assert.match(html, /vix::[\s\S]*?print/);
assert.ok(html.includes('Total: 10'));
assert.ok(html.includes('The first run may also show build progress.'));
assert.doesNotMatch(html.match(/<div class="home-hero">[\s\S]*?<section class="home-section/)?.[0] || '', /<h1[^>]*>Vix\.cpp<\/h1>/);
assert.ok(frenchHtml.includes('Une plateforme de programmation C++ pour le développement de logiciels natifs.'));
assert.ok(frenchHtml.includes('Écrivez et exécutez des programmes C++20 ordinaires'));
assert.ok(frenchHtml.includes('Télécharger Vix'));
assert.ok(frenchHtml.includes('Total: 10'));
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
assert.match(css, /\.home-hero \{[^}]*align-items: center;/);
assert.match(css, /\.prose \.home-action-primary:link, \.prose \.home-action-primary:visited \{ color: var\(--home-button-ink\); \}/);
assert.match(css, /\.prose \.home-action-secondary:link, \.prose \.home-action-secondary:visited \{ color: var\(--ink\); \}/);
assert.match(css, /\.home-action-primary:active \{/);
const buttonContrast = (theme) => {
  const block = theme ? css.match(/:root\[data-theme="light"\] \{([\s\S]*?)\n\}/)?.[1] : css.match(/:root \{([\s\S]*?)\n\}/)?.[1];
  const color = (name) => block.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))?.[1];
  const luminance = (hex) => {
    const channel = [1, 3, 5].map((position) => parseInt(hex.slice(position, position + 2), 16) / 255)
      .map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
    return channel[0] * .2126 + channel[1] * .7152 + channel[2] * .0722;
  };
  const a = luminance(color('home-button-bg'));
  const b = luminance(color('home-button-ink'));
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
};
assert.ok(buttonContrast(false) >= 4.5, 'dark primary button contrast must meet WCAG AA');
assert.ok(buttonContrast(true) >= 4.5, 'light primary button contrast must meet WCAG AA');
assert.match(css, /\.home-use-grid \{ display: grid; grid-template-columns: repeat\(2,/);
assert.match(css, /\.home-foundations, \.home-use-grid, \.home-workflow-grid, \.home-community-links \{ grid-template-columns: 1fr;/);
assert.ok(search.some((entry) => entry.route === '/releases/' && entry.text.includes(latest.tag.slice(1))));
assert.ok(sitemap.includes('<loc>https://vixcpp.com/</loc>'));
console.log(`Homepage: ${latest.tag}, C++ example, four use cases, six Domains, links, search and sitemap verified`);
