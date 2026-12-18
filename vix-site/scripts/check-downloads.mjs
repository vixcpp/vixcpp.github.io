import assert from 'node:assert/strict';
import { createHash, generateKeyPairSync, sign } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readFile, writeFile, mkdir, mkdtemp, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { renderDownloads } from './downloads.mjs';

const root = resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(join(root, 'content/releases.json'), 'utf8'));
const index = JSON.parse(await readFile(join(root, 'dist/downloads/index.json'), 'utf8'));
const html = await readFile(join(root, 'dist/downloads/index.html'), 'utf8');
const archive = JSON.parse(await readFile(join(root, 'dist/downloads/archive/index.json'), 'utf8'));
const archiveHtml = await readFile(join(root, 'dist/downloads/archive/index.html'), 'utf8');

assert.equal(index.format, 2);
assert.match(html, /Download a complete Vix distribution for your computer/);
assert.ok(html.indexOf('Latest stable release') < html.indexOf('Host distributions'));
assert.ok(html.indexOf('Host distributions') < html.indexOf('Included target SDKs'));
assert.ok(html.indexOf('Included target SDKs') < html.indexOf('Previous stable releases'));
assert.ok(html.indexOf('Previous stable releases') < html.indexOf('Install or upgrade'));
assert.ok(html.indexOf('Install or upgrade') < html.indexOf('Verify your download'));
assert.doesNotMatch(html, /curl -fL|mkdir -p|sha256sum -c|node verify\.mjs|type -a vix/);
assert.doesNotMatch(html, />Theme<\/button>/);
assert.doesNotMatch(html, /Legacy signing key|Previous-generation SDK profile archives|Historical prereleases/);
assert.match(archiveHtml, /Legacy signing key/);
assert.match(archiveHtml, /minisign -Vm/);
assert.match(archiveHtml, /v2\.9\.0/);
assert.match(archiveHtml, /Vix 2\.x uses a different distribution and signing contract/);
assert.equal(archive.previous_generation.length + archive.earlier_current_releases.length +
  archive.historical_prereleases.length + (index.latest_stable ? 1 : 0) + index.development_builds.length,
  source.releases.length);
if (index.latest_stable) {
  assert.equal(index.latest_stable.tag, 'v3.0.2');
  assert.equal(index.latest_stable.published_at.slice(0, 10), '2026-12-18');
  const stableSource = source.releases.find(release => !release.prerelease && Number(release.tag.match(/^v(\d+)/)?.[1]) >= 3);
  assert.equal(index.latest_stable.tag, stableSource.tag);
  assert.equal(index.latest_stable.notes, source.releases.find(release => release.tag === index.latest_stable.tag).notes);
  assert.doesNotMatch(html, /class="release-notes"/);
  const installerAssets = stableSource.assets.filter(asset => asset.name.startsWith('vix-installer-') &&
    asset.name.includes(stableSource.tag.slice(1)) && /\.(?:tar\.gz|zip)$/.test(asset.name));
  assert.equal(index.latest_stable.installers.length, installerAssets.length);
  if (installerAssets.length) {
    assert.equal(index.latest_stable.installer.name, installerAssets[0].name);
    if (installerAssets[0].digest) assert.match(html, /GitHub SHA-256/);
  } else {
    assert.equal(index.latest_stable.installer, null);
  }
  assert.match(html, /Source code/);
  assert.match(html, /Verify your download/);
  assert.match(html, /Previous stable releases/);
  assert.match(html, /Platform support/);
  assert.match(html, /role="region" aria-label="Host distributions" tabindex="0"/);
  assert.match(html, /Scroll horizontally to see every column/);
  assert.equal(index.latest_stable.source_tarball_url, stableSource.source_tarball_url);
  assert.equal(index.latest_stable.source_zipball_url, stableSource.source_zipball_url);
  if (stableSource.source_tarball_url) assert.ok(html.includes(stableSource.source_tarball_url));
  if (stableSource.source_zipball_url) assert.ok(html.includes(stableSource.source_zipball_url));
  assert.equal(index.latest_stable.published_at, source.releases.find(release => release.tag === index.latest_stable.tag).published_at);
  for (const row of [...index.latest_stable.host_distributions, ...index.latest_stable.target_sdks]) {
    assert.ok(html.includes(row.name));
    assert.ok(source.releases.find(release => release.tag === index.latest_stable.tag).assets.some(asset => asset.url === row.url && asset.size === row.size));
  }
  if (index.latest_stable.tag === 'v3.0.2') {
    assert.equal(index.latest_stable.host_distributions.length, 5);
    assert.equal(index.latest_stable.target_sdks.length, 0);
    assert.deepEqual(index.latest_stable.host_distributions.map(row => row.name).sort(), [
      'vix-aarch64-linux-gnu-3.0.2.tar.gz', 'vix-aarch64-macos-3.0.2.tar.gz',
      'vix-x86_64-linux-gnu-3.0.2.tar.gz', 'vix-x86_64-macos-3.0.2.tar.gz',
      'vix-x86_64-windows-msvc-3.0.2.zip',
    ]);
    assert.match(stableSource.manifest_text, /^sequence = 195$/m);
    assert.match(html, /Maintenance release/);
    assert.match(html, /December 18, 2026/);
    assert.match(html, /system CA bundle/);
    assert.match(html, /recovery key/);
    assert.match(html, /Vix 3\.0\.1.*Maintenance release/s);
    assert.match(html, /December 17, 2026/);
    assert.match(html, /Vix 3\.0\.0.*Initial Vix 3 release/s);
    assert.match(html, /December 14, 2026/);
    assert.ok(html.includes('https://github.com/vixcpp/vix/releases/tag/v3.0.2'));
    assert.ok(html.includes('https://github.com/vixcpp/vix/releases/tag/v3.0.1'));
    assert.ok(html.includes('https://github.com/vixcpp/vix/releases/tag/v3.0.0'));
    assert.ok(html.includes('https://github.com/vixcpp/vix/releases/tag/v3.0.0#assets'));
    for (const label of ['Android ARM64', 'Android x86-64', 'WASI', 'API 21', 'Preview 2'])
      assert.ok(html.includes(label));
    assert.match(html, /bundled in every complete host archive/);
    assert.match(html, /They are not separate downloads/);
    assert.match(html, /Android physical-device execution and equivalent cross-compilation from the other four host archives were not established/);
    assert.doesNotMatch(html, /No distribution is published in this category/);
    assert.doesNotMatch(html, /href="[^"]*vix-sdk-(?:android|wasm32)/);
    assert.ok(archive.earlier_current_releases.find(release => release.tag === 'v3.0.1'));
    assert.ok(archive.earlier_current_releases.find(release => release.tag === 'v3.0.0')?.assets
      .some(asset => asset.name === 'vix-x86_64-linux-gnu-3.0.0-r2.tar.gz'));
    assert.match(archiveHtml, /v3\.0\.0/);
    assert.doesNotMatch(html, /vix uninstall<\/code> if supported/);
    assert.match(html, /3\.0\.0 CLI does not provide <code>vix uninstall<\/code>/);
    assert.doesNotMatch(html, /end.of.life|fully secure|binary compatible|supported through/i);
  }
} else {
  assert.match(html, /No current-generation stable distribution is published/);
}
assert.ok(index.development_builds.every(release => release.prerelease && Number(release.tag.match(/^v(\d+)/)?.[1]) >= 3 && release.assets.length));

const fixture = await mkdtemp(join(tmpdir(), 'vix-download-catalog-'));
try {
  await mkdir(join(fixture, 'public'));
  await mkdir(join(fixture, 'content'));
  await cp(join(root, 'public/install.sh'), join(fixture, 'public/install.sh'));
  await cp(join(root, 'public/install.ps1'), join(fixture, 'public/install.ps1'));
  await cp(join(root, 'content/downloads-notes.json'), join(fixture, 'content/downloads-notes.json'));
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const key = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex');
  const trust = { format: 1, key_id: 'fixture-key', algorithm: 'ed25519', public_key_hex: key };
  await writeFile(join(fixture, 'content/release-trust.json'), JSON.stringify(trust));
  const tag = 'v3.0.0';
  const base = `https://github.com/vixcpp/vix/releases/download/${tag}/`;
  const archiveBytes = Buffer.alloc(100, 0x78);
  const digest = `sha256:${createHash('sha256').update(archiveBytes).digest('hex')}`;
  const entries = [
    { kind: 'host', id: 'host-x86_64-linux-gnu', host: 'x86_64-linux-gnu', name: 'vix-x86_64-linux-gnu-3.0.0.tar.gz' },
    { kind: 'host', id: 'host-aarch64-macos', host: 'aarch64-macos', name: 'vix-aarch64-macos-3.0.0.tar.gz' },
    ...['android-arm64-v8a-api21', 'android-x86_64-api21', 'wasm32-wasip2'].map(target =>
      ({ kind: 'target-sdk', id: target, target, name: `vix-sdk-${target}-3.0.0.tar.gz` })),
  ];
  let manifest = 'format = 1\ngeneration = "current"\nversion = "3.0.0"\nchannel = "stable"\nsequence = 1\n';
  for (const entry of entries) {
    manifest += `\n[[${entry.kind === 'host' ? 'artifact' : 'component'}]]\nid = "${entry.id}"\n`;
    manifest += entry.kind === 'host' ? `host = "${entry.host}"\n` : `kind = "target-sdk"\ntarget = "${entry.target}"\n`;
    manifest += `location = "${base}${entry.name}"\narchive = "tar.gz"\ndigest = "${digest}"\nsize = 100\n`;
    if (entry.kind === 'target-sdk') manifest += 'install-path = "target-sdks"\n';
  }
  const signature = sign(null, Buffer.from(`VIX-RELEASE-MANIFEST-v1\n${manifest}`), privateKey).toString('hex');
  const release = {
    tag, published_at: '2026-12-13T00:00:00Z', prerelease: false,
    url: `https://github.com/vixcpp/vix/releases/tag/${tag}`, notes: 'Published Vix 3.0.0.',
    assets: [
      ...entries.map(entry => ({ name: entry.name, url: `${base}${entry.name}`, size: 100, digest })),
      { name: 'release-manifest.toml', url: `${base}release-manifest.toml`, size: manifest.length, digest: null },
      { name: 'release-signature.toml', url: `${base}release-signature.toml`, size: 200, digest: null },
    ],
    manifest_text: manifest,
    signature_text: `format = 1\nalgorithm = "ed25519"\nkey-id = "fixture-key"\nsignature = "${signature}"\n`,
  };
  const fixtureSource = { source: source.source, synced_at: '2026-12-13T00:00:00Z', latest_links: { release_notes: null, documentation: null }, releases: [release] };
  const writeSource = async value => writeFile(join(fixture, 'content/releases.json'), JSON.stringify(value));
  await writeSource(fixtureSource);
  const verified = await renderDownloads(fixture);
  assert.equal(verified.index.latest_stable.tag, tag);
  assert.equal(verified.index.latest_stable.host_distributions.length, 2);
  assert.equal(verified.index.latest_stable.host_distributions[1].os, 'macos');
  assert.equal(verified.index.latest_stable.target_sdks.length, 3);
  assert.ok(!verified.html.includes('Published Vix 3.0.0.'));
  assert.equal(verified.index.latest_stable.installer, null);
  const withInstaller = structuredClone(fixtureSource);
  withInstaller.releases[0].assets.push({ name: 'vix-installer-aarch64-macos-3.0.0.zip',
    url: `${base}vix-installer-aarch64-macos-3.0.0.zip`, size: 100, digest });
  await writeSource(withInstaller);
  const installerCatalog = await renderDownloads(fixture);
  assert.equal(installerCatalog.index.latest_stable.installers[0].os, 'macos');
  assert.equal(installerCatalog.index.latest_stable.installers[0].arch, 'aarch64');
  assert.match(installerCatalog.html, /vix-installer-aarch64-macos-3\.0\.0\.zip/);
  await writeSource(fixtureSource);
  const manifestFile = join(fixture, 'release-manifest.toml');
  const signatureFile = join(fixture, 'release-signature.toml');
  const archiveFile = join(fixture, entries[0].name);
  await writeFile(manifestFile, manifest);
  await writeFile(signatureFile, release.signature_text);
  await writeFile(archiveFile, archiveBytes);
  const verifyArgs = [join(root, 'public/downloads/verify.mjs'), trust.key_id, key, '3.0.0',
    manifestFile, signatureFile, archiveFile];
  assert.equal(spawnSync(process.execPath, verifyArgs).status, 0);
  assert.equal(spawnSync(process.execPath, [...verifyArgs.slice(0, 3), '3.0.1', ...verifyArgs.slice(4)]).status, 1);
  await writeFile(archiveFile, Buffer.alloc(100, 0x79));
  assert.equal(spawnSync(process.execPath, verifyArgs).status, 1);
  const withPrerelease = structuredClone(fixtureSource);
  withPrerelease.releases.unshift({ tag: 'v3.1.0-rc1', published_at: '2026-12-14T00:00:00Z',
    prerelease: true, url: 'https://github.com/vixcpp/vix/releases/tag/v3.1.0-rc1', notes: 'Preview.', assets: [] });
  await writeSource(withPrerelease);
  const separated = await renderDownloads(fixture);
  assert.equal(separated.index.latest_stable.tag, tag);
  assert.equal(separated.index.development_builds.length, 0);
  assert.equal(separated.archiveIndex.historical_prereleases[0].tag, 'v3.1.0-rc1');
  withPrerelease.releases[0].assets.push({ name: 'vix-x86_64-linux-gnu-3.1.0-rc1.tar.gz',
    url: 'https://github.com/vixcpp/vix/releases/download/v3.1.0-rc1/vix-x86_64-linux-gnu-3.1.0-rc1.tar.gz',
    size: 100, digest });
  await writeSource(withPrerelease);
  const publishedDevelopment = await renderDownloads(fixture);
  assert.equal(publishedDevelopment.index.development_builds[0].tag, 'v3.1.0-rc1');
  assert.match(publishedDevelopment.html, /Development builds/);
  const changed = structuredClone(fixtureSource);
  changed.releases[0].manifest_text = changed.releases[0].manifest_text.replace('sequence = 1', 'sequence = 2');
  await writeSource(changed);
  await assert.rejects(renderDownloads(fixture), /signature does not verify/);
  const mismatch = structuredClone(fixtureSource);
  mismatch.releases[0].assets[0].size = 101;
  await writeSource(mismatch);
  await assert.rejects(renderDownloads(fixture), /differs from its signed metadata/);
  const badSource = structuredClone(fixtureSource);
  badSource.releases[0].source_tarball_url = 'https://example.invalid/source.tar.gz';
  await writeSource(badSource);
  await assert.rejects(renderDownloads(fixture), /Invalid published release metadata/);
  const missingSignature = structuredClone(fixtureSource);
  missingSignature.releases[0].assets = missingSignature.releases[0].assets.filter(asset => asset.name !== 'release-signature.toml');
  await writeSource(missingSignature);
  await assert.rejects(renderDownloads(fixture), /lacks signed metadata/);
} finally {
  await rm(fixture, { recursive: true, force: true });
}
console.log('Download catalog matches GitHub Releases metadata and rejects unsigned or altered current releases');
