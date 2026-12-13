import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir, mkdtemp, cp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { renderDownloads } from './downloads.mjs';

const root = resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(join(root, 'content/releases.json'), 'utf8'));
const index = JSON.parse(await readFile(join(root, 'dist/downloads/index.json'), 'utf8'));
const html = await readFile(join(root, 'dist/downloads/index.html'), 'utf8');
const latest = source.releases.find(release => !release.prerelease);

assert.equal(index.history.length, source.releases.length);
assert.equal(index.latest_stable?.tag, latest?.tag);
assert.equal(index.latest_stable?.target_sdks.length, 0);
assert.match(html, /Full release history/);
assert.match(html, /Version-specific documentation/);
assert.match(html, /minisign -Vm/);
assert.ok(!html.includes('3.0.0-dev.'));
for (const row of [...index.latest_stable.host_distributions, ...index.latest_stable.legacy_sdk_bundles]) {
  assert.ok(html.includes(row.name));
  assert.ok(latest.assets.some(asset => asset.url === row.signature));
  assert.ok(latest.assets.some(asset => asset.url === row.sha256));
}

const fixture = await mkdtemp(join(tmpdir(), 'vix-download-catalog-'));
try {
  await mkdir(join(fixture, 'public'));
  await mkdir(join(fixture, 'content'));
  await cp(join(root, 'public/install.sh'), join(fixture, 'public/install.sh'));
  await cp(join(root, 'public/install.ps1'), join(fixture, 'public/install.ps1'));
  const missingSignature = structuredClone(source);
  missingSignature.releases[0].assets = missingSignature.releases[0].assets.filter(asset =>
    asset.name !== `${index.latest_stable.host_distributions[0].name}.minisig`);
  await writeFile(join(fixture, 'content/releases.json'), JSON.stringify(missingSignature));
  await assert.rejects(renderDownloads(fixture), /lacks verification assets/);
  const untrustedCurrent = structuredClone(source);
  untrustedCurrent.releases[0].tag = 'v3.0.0';
  untrustedCurrent.releases[0].url = 'https://github.com/vixcpp/vix/releases/tag/v3.0.0';
  untrustedCurrent.releases[0].assets = [];
  untrustedCurrent.latest_links = { release_notes: null, documentation: null };
  await writeFile(join(fixture, 'content/releases.json'), JSON.stringify(untrustedCurrent));
  await assert.rejects(renderDownloads(fixture), /production public key|published Ed25519 trust key/);
} finally {
  await rm(fixture, { recursive: true, force: true });
}
console.log('Download catalog matches published metadata and rejects incomplete or untrusted releases');
