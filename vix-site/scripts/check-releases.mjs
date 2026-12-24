import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { renderDownloads } from './downloads.mjs';
import { renderReleasePages, authoredSections } from './release-pages.mjs';
import { renderReleaseInline, releaseInlineTokens } from './release-inline.mjs';
import { highestStable, compareReleaseTags } from './release-versions.mjs';
import { matchesReleaseVersion } from '../public/assets/release-history-filter.mjs';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'dist');
const { catalog } = await renderDownloads(root);
const releases = catalog.releases;
const pages = await renderReleasePages(root, catalog);
const frPages = await renderReleasePages(root, catalog, 'fr');
const sitemap = await readFile(join(out, 'sitemap.xml'), 'utf8');
const search = JSON.parse(await readFile(join(out, 'search-index.json'), 'utf8'));
const searchRoutes = new Set(search.map(item => item.route));
const readPage = (tag, locale = 'en') => readFile(join(out,
  locale === 'fr' ? 'fr' : '', 'releases', tag, 'index.html'), 'utf8');

const majorVersions = [...new Set(releases.map(item => /^v(\d+)/.exec(item.tag)[1]))];
assert.equal(pages.length, releases.length + 1 + majorVersions.length);
assert.equal(frPages.length, pages.length);
assert.equal(new Set(pages.map(page => page.route)).size, pages.length);
for (const page of pages) {
  const file = join(out, page.route.slice(1), 'index.html');
  assert.ok(await stat(file).catch(() => null));
  const html = await readFile(file, 'utf8');
  assert.ok(html.includes(`https://vixcpp.com${page.route}`));
  assert.ok(searchRoutes.has(page.route));
  assert.ok(sitemap.includes(`<loc>https://vixcpp.com${page.route}</loc>`));
  const frHtml = await readFile(join(out, 'fr', page.route.slice(1), 'index.html'), 'utf8');
  assert.ok(frHtml.includes(`https://vixcpp.com/fr${page.route}`));
}
const index = await readFile(join(out, 'releases/index.html'), 'utf8');
const latest = highestStable(releases, (_, parts) => parts[0] >= 3) || highestStable(releases);
assert.ok(index.includes('Latest stable release'));
assert.ok(index.includes(`/releases/${latest.tag}/`));
assert.match(index, /<h1>Release history<\/h1>/);
assert.match(index, /<h2>Recent releases<\/h2>/);
assert.match(index, /<h2>Generations<\/h2>/);
for (const major of majorVersions) {
  assert.ok(index.includes(`/releases/${major}/`));
  for (const locale of ['en', 'fr']) {
    const html = await readPage(major, locale);
    assert.ok(html.includes(`/releases/${major}/`));
    assert.ok(html.includes(`https://vixcpp.com${locale === 'fr' ? '/fr' : ''}/releases/${major}/`));
    for (const release of releases.filter(item => item.tag.startsWith(`v${major}.`)))
      assert.ok(html.includes(`/releases/${release.tag}/`), `Generation ${major} omits ${release.tag}`);
    assert.doesNotMatch(html, /<details class="release-series/);
  }
}
for (const tag of ['v3.0.2', 'v3.0.1', 'v3.0.0'])
  assert.ok(index.includes(`/releases/${tag}/`));
assert.equal((index.match(/<h2>Vix \d+\.\d+<\/h2>/g) || []).length, 0);
const release3 = await readPage('3');
assert.doesNotMatch(release3, /data-release-filter/);
for (const major of ['1', '2']) {
  const html = await readPage(major);
  assert.match(html, /data-release-filter/);
  assert.match(html, /release-history-filter\.mjs/);
  assert.doesNotMatch(html, /<input[^>]+type="search"/);
}
assert.ok(matchesReleaseVersion('2.8', 'v2.8.4'));
assert.ok(matchesReleaseVersion('v2.8.4', 'v2.8.4'));
assert.ok(!matchesReleaseVersion('2.8', 'v2.9.0'));
assert.ok(compareReleaseTags('v3.0.2', 'v3.0.1') > 0);
assert.ok(compareReleaseTags('v3.1.0', 'v3.1.0-rc.2') > 0);
assert.ok(compareReleaseTags('v3.1.0-rc.10', 'v3.1.0-rc.2') > 0);
assert.equal(authoredSections({ sections: [], changes: [] }), '');
assert.match(authoredSections({ sections: [{ kind: 'improvements', title: 'Improved behavior',
  items: ['`A` is faster to configure.'] }], changes: [] }), /<h2>Improved behavior<\/h2>.*<code>A<\/code>/);
const ordered = [...releases].sort((a, b) => compareReleaseTags(b.tag, a.tag));
for (const release of ordered) {
  const html = await readPage(release.tag);
  const position = ordered.indexOf(release);
  if (position + 1 < ordered.length) assert.ok(html.includes(`/releases/${ordered[position + 1].tag}/`));
  if (position > 0) assert.ok(html.includes(`/releases/${ordered[position - 1].tag}/`));
  assert.ok(html.includes(release.url));
  if (release.tag !== latest.tag) assert.doesNotMatch(html, /Previous published release|Latest stable release/);
}

for (const [tag, sequence] of [['v3.0.0', 193], ['v3.0.1', 194], ['v3.0.2', 195]]) {
  const release = releases.find(item => item.tag === tag);
  const rows = catalog.verifiedCurrent.get(tag).filter(row => row.kind === 'host');
  for (const locale of ['en', 'fr']) {
    const html = await readPage(tag, locale);
    assert.ok(html.includes(release.url));
    assert.ok(html.includes(`<code>${sequence}</code>`));
    assert.ok(html.includes('<details class="release-technical">'));
    for (const name of ['release-manifest.toml', 'release-signature.toml', 'SHA256SUMS'])
      assert.ok(html.includes(name));
    assert.ok(html.includes('data-host-picker'));
    assert.ok(html.includes('class="host-picker-primary" href="#host-distributions"'));
    assert.ok(html.includes(locale === 'fr' ? '<th scope="col">Plateforme</th>' : '<th scope="col">Platform</th>'));
    assert.ok(html.includes('<th scope="col">Format</th>'));
    assert.equal((html.match(/data-host-asset/g) || []).length, 5);
    for (const row of rows) {
      assert.ok(html.includes(`href="${row.url}"`), `${tag} ${locale} omits ${row.name}`);
      assert.ok(html.includes(`data-filename="${row.name}"`));
    }
    assert.doesNotMatch(html, /href="[^"]*vix-sdk-(?:android|wasm32)/);
    assert.doesNotMatch(html, /<h2>Platform qualification<\/h2>|<h2>Qualification des plateformes<\/h2>/);
  }
}
const en300 = await readPage('v3.0.0');
const fr300 = await readPage('v3.0.0', 'fr');
const en301 = await readPage('v3.0.1');
const fr301 = await readPage('v3.0.1', 'fr');
const en302 = await readPage('v3.0.2');
const fr302 = await readPage('v3.0.2', 'fr');
assert.match(en300, /Vix 3 foundations/);
assert.match(en300, /Migration from Vix 2/);
assert.match(en300, /sequence 193/);
assert.match(en300, /vix-x86_64-linux-gnu-3\.0\.0-r2\.tar\.gz/);
assert.doesNotMatch(en300, /href="[^"]*vix-x86_64-linux-gnu-3\.0\.0\.tar\.gz/);
assert.match(en300, /release-history\/v3\.0\.0-initial/);
assert.match(fr300, /Migration depuis Vix 2/);
assert.match(en301, /<h2>Bug fixes<\/h2>/);
assert.match(fr301, /<h2>Corrections<\/h2>/);
for (const component of ['Files', 'Network', 'HTTP and TLS', 'Toolchain'])
  assert.ok(en301.includes(`<h3>${component}</h3>`));
for (const id of ['files-copy', 'files-remove', 'files-open', 'listener-restart', 'persistent-https', 'managed-runtime'])
  assert.ok(en301.includes(`id="${id}"`) && fr301.includes(`id="${id}"`));
for (const url of ['/docs/reference/files/functions/copy_file/', '/docs/reference/files/functions/remove_tree/',
  '/docs/reference/files/functions/open/', '/docs/domains/http/shutdown-and-closure/',
  '/docs/reference/network/types/tcplistener/'])
  assert.ok(en301.includes(`href="${url}"`) && fr301.includes(`href="/fr${url}"`));
assert.match(en301, /<code>\.vix-runtime<\/code>/);
assert.match(en302, /Linux system CA certificates/);
assert.match(en302, /certificate-chain and hostname verification/);
assert.match(en302, /<code>SSL_CERT_FILE<\/code>/);
assert.match(fr302, /<code>SSL_CERT_DIR<\/code>/);
assert.match(en302, /No public C\+\+ API/);
assert.match(renderReleaseInline('Use `copy_file()` and [`open()`](/docs/reference/files/functions/open/).'),
  /<code>copy_file\(\)<\/code>.*<a href="\/docs\/reference\/files\/functions\/open\/"><code>open\(\)<\/code><\/a>/);
assert.match(renderReleaseInline('<script>alert(1)</script>'), /&lt;script&gt;/);
assert.match(renderReleaseInline('[<b>](/docs/standard/)'), /&lt;b&gt;/);
assert.throws(() => releaseInlineTokens('[unsafe](javascript:alert)'), /Unsafe release link/);
assert.throws(() => releaseInlineTokens('[unsafe](https://example.com/)'), /Unsafe release link/);

const historical = await readPage('v2.9.0');
assert.match(historical, /Minisign signature/);
assert.doesNotMatch(historical, /Signed release sequence/);
const noAssets = await readPage('v1.16.0');
assert.match(noAssets, /No downloadable files are listed/);
assert.doesNotMatch(noAssets, /Download this release/);

// Future metadata does not require a version-specific rendering branch.
const future = structuredClone(releases[0]);
future.tag = 'v3.1.0-rc1';
future.url = 'https://github.com/vixcpp/vix/releases/tag/v3.1.0-rc1';
future.prerelease = true;
future.published_at = '2026-12-18T00:00:00Z';
future.assets = [];
future.notes = null;
delete future.manifest_text;
delete future.signature_text;
const simulated = await renderReleasePages(root, { ...catalog, releases: [future, ...releases] });
assert.ok(simulated.some(page => page.route === '/releases/v3.1.0-rc1/' &&
  page.html.includes('Only publication metadata is available')));
const futureMajor = { ...future, tag: 'v4.0.0-rc.1',
  url: 'https://github.com/vixcpp/vix/releases/tag/v4.0.0-rc.1' };
const simulatedMajor = await renderReleasePages(root, { ...catalog, releases: [futureMajor, ...releases] }, 'fr');
assert.ok(simulatedMajor.some(page => page.route === '/releases/4/' &&
  page.html.includes('v4.0.0-rc.1') && page.html.includes('1 version')));
assert.ok(simulatedMajor.some(page => page.route === '/releases/v4.0.0-rc.1/'));
assert.ok(simulatedMajor.find(page => page.route === '/releases/')?.html.includes('Vix 3.0.2'));

console.log(`Release history: ${releases.length} EN/FR version pages, ${majorVersions.length} generations, signed data, safe notes and future routes verified`);
