import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyCurrentRelease } from './verify-current-release.mjs';

const repository = 'https://github.com/vixcpp/vix';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const link = (url, label) => `<a href="${escape(url)}">${escape(label)}</a>`;
const size = bytes => `${(bytes / 1048576).toFixed(2)} MiB`;
const date = value => value?.slice(0, 10) || 'Unknown';
const major = release => Number(release.tag.match(/^v(\d+)/)?.[1]);

function validateRelease(release) {
  if (!/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(release.tag) ||
      !/^\d{4}-\d\d-\d\dT/.test(release.published_at) ||
      release.url !== `${repository}/releases/tag/${release.tag}` ||
      typeof release.prerelease !== 'boolean' ||
      (release.notes !== null && typeof release.notes !== 'string') || !Array.isArray(release.assets))
    throw new Error(`Invalid published release metadata: ${release.tag}`);
  const names = new Set();
  for (const asset of release.assets) {
    if (!/^[A-Za-z0-9._-]+$/.test(asset.name) || !Number.isSafeInteger(asset.size) || asset.size < 0 ||
        asset.url !== `${repository}/releases/download/${release.tag}/${asset.name}` || names.has(asset.name) ||
        (asset.digest !== null && !/^sha256:[0-9a-f]{64}$/.test(asset.digest)))
      throw new Error(`Invalid release asset metadata: ${release.tag}/${asset.name}`);
    names.add(asset.name);
  }
}

async function legacyKey(root) {
  const sh = await readFile(join(root, 'public/install.sh'), 'utf8');
  const ps = await readFile(join(root, 'public/install.ps1'), 'utf8');
  const unix = sh.match(/^MINISIGN_PUBKEY="([A-Za-z0-9+/=]+)"$/m)?.[1];
  const windows = ps.match(/^\$MinisignPubkey = "([A-Za-z0-9+/=]+)"$/m)?.[1];
  if (!unix || unix !== windows) throw new Error('Installer signing keys disagree');
  return unix;
}

function legacyDistributions(release) {
  const assets = new Map(release.assets.map(asset => [asset.name, asset]));
  const hosts = [];
  const legacySdks = [];
  for (const asset of release.assets) {
    let os, arch;
    const unixHost = asset.name.match(/^vix-(linux|macos)-(x86_64|aarch64)\.tar\.gz$/);
    const windowsHost = asset.name.match(/^vix-windows-(x86_64)\.zip$/);
    const sdk = asset.name.match(/^vix-sdk-([a-z0-9-]+)-linux-(x86_64)\.tar\.gz$/);
    if (unixHost) [, os, arch] = unixHost;
    else if (windowsHost) { arch = windowsHost[1]; os = 'windows'; }
    else if (sdk) os = 'linux', arch = sdk[2];
    else continue;
    const signature = assets.get(`${asset.name}.minisig`);
    const checksum = assets.get(`${asset.name}.sha256`);
    if (!signature || !checksum) throw new Error(`Published archive lacks verification assets: ${release.tag}/${asset.name}`);
    const row = { os, arch, name: asset.name, url: asset.url, signature: signature.url, sha256: checksum.url, size: asset.size };
    (sdk ? legacySdks : hosts).push(row);
  }
  return { hosts, legacySdks };
}

function table(rows, current = false) {
  if (!rows.length) return '<p>No artifacts are published for this category.</p>';
  return `<div class="download-table-wrap"><table class="download-table"><thead><tr><th scope="col">OS / target</th><th scope="col">Architecture</th><th scope="col">Filename</th><th scope="col">Verification</th><th scope="col">Size</th></tr></thead><tbody>${rows.map(row => `<tr><td>${escape(row.os === 'macos' ? 'macOS' : row.os === 'windows' ? 'Windows' : row.os === 'linux' ? 'Linux' : row.os)}</td><td>${escape(row.arch)}</td><td>${link(row.url, row.name)}</td><td>${current ? `${link(row.manifest, 'signed manifest')} · ${link(row.signature, 'signature')}` : `${link(row.signature, 'minisig')} · ${link(row.sha256, 'SHA-256')}`}</td><td>${size(row.size)}</td></tr>`).join('')}</tbody></table></div>`;
}

function releaseNotes(release) {
  return release.notes ? `<h3>Release notes</h3><div class="release-notes">${escape(release.notes)}</div>` : '';
}

export async function renderDownloads(root) {
  const source = JSON.parse(await readFile(join(root, 'content/releases.json'), 'utf8'));
  const trust = JSON.parse(await readFile(join(root, 'content/release-trust.json'), 'utf8'));
  if (source.source !== 'https://api.github.com/repos/vixcpp/vix/releases' || !Array.isArray(source.releases) ||
      !/^\d{4}-\d\d-\d\dT/.test(source.synced_at))
    throw new Error('Invalid release catalog source');
  for (const release of source.releases) validateRelease(release);
  const releases = source.releases;
  if (new Set(releases.map(release => release.tag)).size !== releases.length ||
      releases.some((release, index) => index && releases[index - 1].published_at < release.published_at))
    throw new Error('Release catalog has duplicate or unordered entries');
  const current = releases.find(release => !release.prerelease && major(release) >= 3);
  const legacy = releases.find(release => !release.prerelease && major(release) < 3);
  const development = releases.filter(release => release.prerelease);
  const legacyKeyValue = await legacyKey(root);
  const verifiedCurrent = new Map(releases.filter(item => !item.prerelease && major(item) >= 3)
    .map(release => [release.tag, verifyCurrentRelease(release, trust)]));
  const currentRows = current ? verifiedCurrent.get(current.tag) : [];
  const hosts = currentRows.filter(row => row.kind === 'host').map(row => {
    const [, arch, os] = row.target.match(/^([a-z0-9_]+)-(linux|macos|windows)/);
    return { ...row, os, arch };
  });
  const targets = currentRows.filter(row => row.kind === 'target-sdk').map(row => ({ ...row, os: row.target, arch: row.target.startsWith('wasm32-') ? 'wasm32' : row.target.split('-')[1] }));
  const legacyRows = legacy ? legacyDistributions(legacy) : { hosts: [], legacySdks: [] };
  if (legacy && !legacyRows.hosts.length) throw new Error(`No verified host distributions for ${legacy.tag}`);
  const latest = current || legacy;
  if (latest && source.latest_links && (source.latest_links.release_notes && source.latest_links.release_notes !== `${repository}/blob/${latest.tag}/CHANGELOG.md` ||
      source.latest_links.documentation && source.latest_links.documentation !== `${repository}/tree/${latest.tag}/docs`))
    throw new Error('Invalid version-specific documentation links');
  const index = {
    format: 1, source: source.source, synced_at: source.synced_at,
    signing: { legacy_minisign_public_key: legacyKeyValue, current_release: trust },
    latest_stable: current ? {
      tag: current.tag, published_at: current.published_at, series: 'current', url: current.url,
      notes: current.notes, release_notes: current.url, documentation: source.latest_links?.documentation || null,
      host_distributions: hosts, target_sdks: targets, legacy_sdk_bundles: [],
    } : legacy ? {
      tag: legacy.tag, published_at: legacy.published_at, series: 'legacy', url: legacy.url,
      notes: legacy.notes, release_notes: source.latest_links?.release_notes || legacy.url,
      documentation: source.latest_links?.documentation || null,
      host_distributions: legacyRows.hosts, target_sdks: [], legacy_sdk_bundles: legacyRows.legacySdks,
    } : null,
    previous_series: legacy ? {
      tag: legacy.tag, published_at: legacy.published_at, url: legacy.url, notes: legacy.notes,
      host_distributions: legacyRows.hosts, legacy_sdk_bundles: legacyRows.legacySdks,
    } : null,
    development_builds: development,
    history: releases.map(({ manifest_text, signature_text, ...release }) => release),
  };
  const currentHtml = current ? `<section aria-labelledby="latest-release"><h2 id="latest-release">Latest stable release: ${escape(current.tag)}</h2><p>Published <time datetime="${date(current.published_at)}">${date(current.published_at)}</time>.</p><p>${link(current.url, 'Release notes')} · ${source.latest_links?.documentation ? link(source.latest_links.documentation, 'Version-specific documentation') : 'Version-specific documentation is not published'} · ${link(current.url, 'GitHub release record')}</p>${releaseNotes(current)}<h3>Host distribution</h3>${table(hosts, true)}<h3>Target SDKs</h3>${table(targets, true)}</section>` : '<section><h2>Current stable release</h2><p>No current Vix.cpp distribution has been published. Development builds are not stable releases.</p></section>';
  const legacyHtml = legacy ? `<section><h2>Previous releases</h2><p>The latest previous-series release is ${link(legacy.url, legacy.tag)}, published ${date(legacy.published_at)}. Its archives and documentation describe that version.</p><p>${source.latest_links?.documentation && !current ? link(source.latest_links.documentation, 'Version-specific documentation') : link(legacy.url, 'Release record')}</p>${releaseNotes(legacy)}<h3>Host distributions</h3>${table(legacyRows.hosts)}<h3>Legacy SDK profile bundles</h3>${table(legacyRows.legacySdks)}</section>` : '';
  const legacyExample = legacyRows.hosts.find(row => row.os === 'linux' && row.arch === 'x86_64') || legacyRows.hosts[0];
  const legacyVerification = legacyExample ? `<p>For a previous-series archive, download the archive and matching <code>.minisig</code>, then run:</p><pre><code>minisign -Vm ${escape(legacyExample.name)} -x ${escape(legacyExample.name)}.minisig -P '${escape(legacyKeyValue)}'</code></pre>` : '';
  const currentVerification = `<p>Current releases are authenticated by a signed Ed25519 release manifest. The published authority key ID is <code>${escape(trust.key_id)}</code>; its 32-byte public key is:</p><pre><code>${escape(trust.public_key_hex)}</code></pre><p>Download the release manifest and signature from the release record. Verify the Ed25519 signature over the exact bytes <code>VIX-RELEASE-MANIFEST-v1\\n</code> followed by the manifest file, then compare each downloaded archive's SHA-256 digest and size with its signed manifest entry. The JSON index records the same published asset URLs, sizes, and digests. A checksum alone does not authenticate the release.</p>`;
  const developmentHtml = development.length ? `<ul>${development.map(release => `<li>${link(release.url, release.tag)} · ${date(release.published_at)} · prerelease</li>`).join('')}</ul>` : '<p>No prerelease build is published in the release catalog.</p>';
  const history = releases.length ? `<details><summary>Show all ${releases.length} published releases</summary><ol class="release-history">${releases.map(release => `<li>${link(release.url, release.tag)} <time datetime="${date(release.published_at)}">${date(release.published_at)}</time>${release.prerelease ? ' · prerelease' : ''}</li>`).join('')}</ol></details>` : '<p>No release history is published.</p>';
  const html = `<section aria-labelledby="verification"><h2 id="verification">Signing keys and verification</h2>${currentVerification}<h3>Previous-series key</h3><p>This Minisign key verifies only the previous-series archives:</p><pre><code>${escape(legacyKeyValue)}</code></pre>${legacyVerification}</section>${currentHtml}${legacyHtml}<section><h2>Development builds</h2>${developmentHtml}</section><section><h2>Full release history</h2>${history}<p>The <a href="/downloads/index.json">machine-readable JSON index</a> includes GitHub's published release metadata.</p></section><section><h2>Installer compatibility</h2><p>The <a href="/install.sh">Unix installer</a> and <a href="/install.ps1">PowerShell installer</a> remain available for previous-series releases. A current stable channel is advertised only when its installer and signed metadata contract are qualified.</p></section>`;
  return { html, index };
}
