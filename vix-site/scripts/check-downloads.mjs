import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { readFile, writeFile, mkdir, mkdtemp, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { renderDownloads } from './downloads.mjs';

const root = resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(join(root, 'content/releases.json'), 'utf8'));
const index = JSON.parse(await readFile(join(root, 'dist/downloads/index.json'), 'utf8'));
const html = await readFile(join(root, 'dist/downloads/index.html'), 'utf8');

assert.equal(index.history.length, source.releases.length);
assert.match(html, /Full release history/);
assert.match(html, /Version-specific documentation/);
assert.match(html, /minisign -Vm/);
assert.ok(!html.includes('3.0.0-dev.'));
assert.ok(index.history.every(release => release.notes === source.releases.find(item => item.tag === release.tag).notes));
if (index.latest_stable?.series === 'current') {
  assert.equal(index.latest_stable.tag, source.releases.find(release => !release.prerelease && /^v[3-9]/.test(release.tag)).tag);
  assert.ok(index.latest_stable.host_distributions.length >= 1);
  for (const row of [...index.latest_stable.host_distributions, ...index.latest_stable.target_sdks]) {
    assert.ok(html.includes(row.name));
    assert.ok(source.releases.find(release => release.tag === index.latest_stable.tag).assets.some(asset => asset.url === row.url && asset.size === row.size));
  }
} else {
  assert.equal(index.latest_stable?.series, 'legacy');
  assert.equal(index.latest_stable?.tag, source.releases.find(release => !release.prerelease).tag);
  assert.ok(index.latest_stable.host_distributions.length > 0);
  assert.match(html, /No current Vix distribution has been published/);
}

const fixture = await mkdtemp(join(tmpdir(), 'vix-download-catalog-'));
try {
  await mkdir(join(fixture, 'public'));
  await mkdir(join(fixture, 'content'));
  await cp(join(root, 'public/install.sh'), join(fixture, 'public/install.sh'));
  await cp(join(root, 'public/install.ps1'), join(fixture, 'public/install.ps1'));
  const { publicKey, privateKey } = generateKeyPairSync('ed25519');
  const key = publicKey.export({ format: 'der', type: 'spki' }).subarray(-32).toString('hex');
  const trust = { format: 1, key_id: 'fixture-key', algorithm: 'ed25519', public_key_hex: key };
  await writeFile(join(fixture, 'content/release-trust.json'), JSON.stringify(trust));
  const tag = 'v3.0.0';
  const base = `https://github.com/vixcpp/vix/releases/download/${tag}/`;
  const digest = `sha256:${'a'.repeat(64)}`;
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
  assert.ok(verified.html.includes('Published Vix 3.0.0.'));
  const withPrerelease = structuredClone(fixtureSource);
  withPrerelease.releases.unshift({ tag: 'v3.1.0-rc1', published_at: '2026-12-14T00:00:00Z',
    prerelease: true, url: 'https://github.com/vixcpp/vix/releases/tag/v3.1.0-rc1', notes: 'Preview.', assets: [] });
  await writeSource(withPrerelease);
  const separated = await renderDownloads(fixture);
  assert.equal(separated.index.latest_stable.tag, tag);
  assert.equal(separated.index.development_builds[0].tag, 'v3.1.0-rc1');
  const changed = structuredClone(fixtureSource);
  changed.releases[0].manifest_text = changed.releases[0].manifest_text.replace('sequence = 1', 'sequence = 2');
  await writeSource(changed);
  await assert.rejects(renderDownloads(fixture), /signature does not verify/);
  const mismatch = structuredClone(fixtureSource);
  mismatch.releases[0].assets[0].size = 101;
  await writeSource(mismatch);
  await assert.rejects(renderDownloads(fixture), /differs from its signed metadata/);
  const missingSignature = structuredClone(fixtureSource);
  missingSignature.releases[0].assets = missingSignature.releases[0].assets.filter(asset => asset.name !== 'release-signature.toml');
  await writeSource(missingSignature);
  await assert.rejects(renderDownloads(fixture), /lacks signed metadata/);
} finally {
  await rm(fixture, { recursive: true, force: true });
}
console.log('Download catalog matches GitHub Releases metadata and rejects unsigned or altered current releases');
