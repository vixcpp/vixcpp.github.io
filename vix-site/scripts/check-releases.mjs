import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { renderDownloads } from './downloads.mjs';
import { renderReleasePages } from './release-pages.mjs';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'dist');
const { catalog } = await renderDownloads(root);
const releases = catalog.releases;
const pages = await renderReleasePages(root, catalog);
const sitemap = await readFile(join(out, 'sitemap.xml'), 'utf8');
const search = JSON.parse(await readFile(join(out, 'search-index.json'), 'utf8'));
const searchRoutes = new Set(search.map(item => item.route));
assert.equal(pages.length, releases.length + 1);
assert.equal(new Set(pages.map(page => page.route)).size, pages.length);
for (const page of pages) {
  const file = join(out, page.route.slice(1), 'index.html');
  assert.ok(await stat(file).catch(() => null), `Missing release page: ${page.route}`);
  const html = await readFile(file, 'utf8');
  assert.ok(html.includes(`<link rel="canonical" href="https://vixcpp.com${page.route}">`));
  assert.ok(searchRoutes.has(page.route), `Search omits ${page.route}`);
  assert.ok(sitemap.includes(`<loc>https://vixcpp.com${page.route}</loc>`), `Sitemap omits ${page.route}`);
}
const index = await readFile(join(out, 'releases/index.html'), 'utf8');
assert.match(index, /Latest stable release[\s\S]*Vix 3\.0\.2/);
assert.match(index, /Vix 3 series/);
assert.match(index, /Earlier Vix 2 releases/);
assert.match(index, /Earlier Vix 1 releases/);
for (const release of releases)
  assert.ok(index.includes(`/releases/${release.tag}/`), `History omits ${release.tag}`);
const html300 = await readFile(join(out, 'releases/v3.0.0/index.html'), 'utf8');
const html301 = await readFile(join(out, 'releases/v3.0.1/index.html'), 'utf8');
const html302 = await readFile(join(out, 'releases/v3.0.2/index.html'), 'utf8');
for (const [release, html, expectedDate, sequence, sourceCommit] of [
  [releases.find(item => item.tag === 'v3.0.0'), html300, 'December 14, 2026', 193, '53e3ca96b8f89355fa272e1c937568025de93f05'],
  [releases.find(item => item.tag === 'v3.0.1'), html301, 'December 17, 2026', 194, 'bc804a0c9bdea0f810c4eb67fb7c0a21eb87619c'],
  [releases.find(item => item.tag === 'v3.0.2'), html302, 'December 18, 2026', 195, 'aa9ec37f11ebe646bcc13a3debfdb1e462dacdb0'],
]) {
  assert.ok(html.includes(expectedDate));
  assert.ok(html.includes(sourceCommit));
  assert.ok(html.includes(`Signed release sequence</dt><dd>${sequence}</dd>`));
  assert.ok(html.includes(release.url));
  assert.ok(html.includes(`https://github.com/vixcpp/vix/releases/download/${release.tag}/release-manifest.toml`));
  assert.ok(html.includes(`https://github.com/vixcpp/vix/releases/download/${release.tag}/release-signature.toml`));
  const rows = catalog.verifiedCurrent.get(release.tag).filter(row => row.kind === 'host');
  assert.equal(rows.length, 5);
  for (const row of rows) assert.ok(html.includes(row.url));
  assert.match(html, /bundled in each complete host archive/);
  assert.doesNotMatch(html, /href="[^"]*vix-sdk-(?:android|wasm32)/);
  assert.match(html, /GitHub generates these archives from the tag. They are separate from Vix-signed binary distributions/);
  assert.match(html, /Android physical devices|physical-device execution/);
  assert.match(html, /Not verified/);
}
assert.match(html300, /vix-x86_64-linux-gnu-3\.0\.0-r2\.tar\.gz/);
assert.match(html300, /076a8be52e91219d7ed5425770acf73f28750440/);
assert.match(html300, /53812205c13c51bdc787ba9642f3338f6a210737/);
assert.doesNotMatch(html300, /href="[^"]*vix-x86_64-linux-gnu-3\.0\.0\.tar\.gz/);
assert.match(html300, /initial Linux-only publication was replaced/i);
assert.match(html300, /Behavior corrected in Vix 3\.0\.1/);
for (const url of ['/docs/reference/files/functions/copy_file/', '/docs/reference/files/functions/remove_tree/',
  '/docs/domains/http/shutdown-and-closure/', '/docs/reference/network/types/tcplistener/'])
  assert.ok(html300.includes(`href="${url}"`), `3.0.0 record lacks affected contract: ${url}`);
assert.match(html301, /adds no new public features/);
for (const text of ['Copying and replacing files', 'Removing directory trees', 'Opening regular files on POSIX',
  'Publishing managed OpenSSL libraries', 'Closing persistent HTTPS sessions', 'Restarting TCP listeners'])
  assert.ok(html301.includes(text), `Missing 3.0.1 change: ${text}`);
for (const url of ['/docs/reference/files/functions/copy_file/', '/docs/reference/files/functions/remove_tree/',
  '/docs/reference/files/functions/open/', '/docs/toolchain/distributions/',
  '/docs/domains/http/shutdown-and-closure/', '/docs/reference/network/types/tcplistener/'])
  assert.ok(html301.includes(`href="${url}"`), `Missing internal release documentation: ${url}`);
assert.ok(html301.indexOf('Platform qualification') < html301.indexOf('Complete host distributions'));
assert.ok(html301.indexOf('Complete host distributions') < html301.indexOf('Technical release identity'));
assert.ok(html301.indexOf('Copying and replacing files') < html301.indexOf('Platform qualification'));
assert.ok(html300.indexOf('Platform qualification') < html300.indexOf('Complete host distributions'));
for (const html of [html300, html301]) {
  assert.match(html, /href="\/docs\/statuses\/#qualification-status"/);
  for (const name of ['technical-status--tested', 'technical-status--partially-tested', 'technical-status--not-verified'])
    assert.ok(html.includes(name), `Release qualification omits ${name}`);
  assert.doesNotMatch(html, /release-status-(?:tested|partially-tested|not-verified)/);
  assert.doesNotMatch(html, /\b(?:critical|fatal)\b/i);
}
assert.match(html301, /484e4c92819ad6144dfcc9de8dbafb5b0845359a/);
assert.match(html301, /53812205c13c51bdc787ba9642f3338f6a210737/);
assert.match(html302, /15c38163654edce4d7616e5342d67db317cc3a9a/);
assert.match(html302, /Finding Linux system CA certificates/);
assert.match(html302, /Authenticating the official Registry from a new installation/);
assert.match(html302, /certificate-chain and hostname verification/);
assert.match(html302, /recovery-signed trust manifest/);
for (const url of ['/docs/toolchain/registry/', '/docs/toolchain/manifests/registries-toml/', '/docs/installation/'])
  assert.ok(html302.includes(`href="${url}"`), `3.0.2 record lacks affected guide: ${url}`);
assert.ok(html302.indexOf('Platform qualification') < html302.indexOf('Complete host distributions'));
assert.ok(html302.indexOf('Complete host distributions') < html302.indexOf('Technical release identity'));
assert.match(html302, /No new public|adds no public C\+\+ API/i);
assert.notEqual(html300, html301);
const historical = await readFile(join(out, 'releases/v2.9.0/index.html'), 'utf8');
assert.match(historical, /Minisign signature/);
assert.doesNotMatch(historical, /Signed release sequence|Verify the Ed25519 signature/);
assert.match(historical, /Only publication metadata is available/);
const noAssets = await readFile(join(out, 'releases/v1.16.0/index.html'), 'utf8');
assert.match(noAssets, /No downloadable files are listed/);
const downloads = await readFile(join(out, 'downloads/index.html'), 'utf8');
assert.match(downloads, /href="\/releases\/"/);

// An unreviewed future prerelease needs only catalog metadata for a stable route.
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

console.log(`Release history: ${releases.length} published version pages, signed Vix 3 identities, historical signing boundaries and future fallback verified`);
