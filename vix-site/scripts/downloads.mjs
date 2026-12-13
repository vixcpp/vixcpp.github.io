import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const repository = 'https://github.com/vixcpp/vix';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const link = (url, label) => `<a href="${escape(url)}">${escape(label)}</a>`;
const size = bytes => `${(bytes / 1048576).toFixed(2)} MiB`;
const date = value => value?.slice(0, 10) || 'Unknown';

function validateRelease(release) {
  if (!/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(release.tag) ||
      !/^\d{4}-\d\d-\d\dT/.test(release.published_at) ||
      release.url !== `${repository}/releases/tag/${release.tag}` ||
      typeof release.prerelease !== 'boolean' || !Array.isArray(release.assets))
    throw new Error(`Invalid published release metadata: ${release.tag}`);
  const names = new Set();
  for (const asset of release.assets) {
    if (!/^[A-Za-z0-9._-]+$/.test(asset.name) || !Number.isSafeInteger(asset.size) || asset.size < 0 ||
        asset.url !== `${repository}/releases/download/${release.tag}/${asset.name}` || names.has(asset.name))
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

function distributions(release) {
  const assets = new Map(release.assets.map(asset => [asset.name, asset]));
  const hosts = [];
  const legacySdks = [];
  for (const asset of release.assets) {
    let os, arch;
    const unixHost = asset.name.match(/^vix-(linux|macos)-(x86_64|aarch64)\.tar\.gz$/);
    const windowsHost = asset.name.match(/^vix-windows-(x86_64)\.zip$/);
    const sdk = asset.name.match(/^vix-sdk-([a-z0-9-]+)-linux-(x86_64)\.tar\.gz$/);
    if (unixHost) [, os, arch] = unixHost;
    else if (windowsHost) {
      arch = windowsHost[1];
      os = 'windows';
    }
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

function table(rows) {
  if (!rows.length) return '<p>No artifacts are published for this category.</p>';
  return `<div class="download-table-wrap"><table class="download-table"><thead><tr><th scope="col">OS</th><th scope="col">Architecture</th><th scope="col">Filename</th><th scope="col">Signature</th><th scope="col">Size</th></tr></thead><tbody>${rows.map(row => `<tr><td>${escape(row.os === 'macos' ? 'macOS' : row.os === 'windows' ? 'Windows' : 'Linux')}</td><td>${escape(row.arch)}</td><td>${link(row.url, row.name)}</td><td>${link(row.signature, 'minisig')} · ${link(row.sha256, 'SHA-256')}</td><td>${size(row.size)}</td></tr>`).join('')}</tbody></table></div>`;
}

export async function renderDownloads(root) {
  const source = JSON.parse(await readFile(join(root, 'content/releases.json'), 'utf8'));
  if (source.source !== 'https://api.github.com/repos/vixcpp/vix/releases' || !Array.isArray(source.releases))
    throw new Error('Invalid release catalog source');
  for (const release of source.releases) validateRelease(release);
  const releases = source.releases;
  if (new Set(releases.map(release => release.tag)).size !== releases.length ||
      releases.some((release, index) => index && releases[index - 1].published_at < release.published_at))
    throw new Error('Release catalog has duplicate or unordered entries');
  const latest = releases.find(release => !release.prerelease);
  if (!/^\d{4}-\d\d-\d\dT/.test(source.synced_at) || !source.latest_links ||
      (latest && (source.latest_links.release_notes && source.latest_links.release_notes !== `${repository}/blob/${latest.tag}/CHANGELOG.md` ||
        source.latest_links.documentation && source.latest_links.documentation !== `${repository}/tree/${latest.tag}/docs`)))
    throw new Error('Invalid release catalog provenance or documentation links');
  const development = releases.filter(release => release.prerelease && Number(release.tag.match(/^v(\d+)/)?.[1]) >= 3);
  const key = await legacyKey(root);
  // The current protected publication process uses an independent Ed25519
  // manifest authority. Its production key has not been published yet.
  const current = releases.filter(release => Number(release.tag.match(/^v(\d+)/)?.[1]) >= 3 ||
    release.assets.some(asset => asset.name === 'release-manifest.toml'));
  if (current.length) throw new Error('Current-generation release metadata needs its published Ed25519 trust key before cataloging');
  const { hosts, legacySdks } = latest ? distributions(latest) : { hosts: [], legacySdks: [] };
  if (latest && !hosts.length) throw new Error(`No verified host distributions for ${latest.tag}`);
  const index = {
    format: 1,
    source: source.source,
    synced_at: source.synced_at,
    signing: { legacy_minisign_public_key: key, current_release_public_key: null },
    latest_stable: latest ? {
      tag: latest.tag, published_at: latest.published_at, series: 'legacy', url: latest.url,
      release_notes: source.latest_links.release_notes, documentation: source.latest_links.documentation,
      host_distributions: hosts, target_sdks: [], legacy_sdk_bundles: legacySdks,
    } : null,
    development_builds: development,
    history: releases,
  };
  const latestHtml = latest ? `<section aria-labelledby="latest-release"><h2 id="latest-release">Latest published stable release: ${escape(latest.tag)}</h2><p>Published <time datetime="${date(latest.published_at)}">${date(latest.published_at)}</time>. This is a previous-generation Vix release. Its archives and documentation describe that version, not the current development platform.</p><p>${link(source.latest_links.release_notes || latest.url, source.latest_links.release_notes ? 'Release notes' : 'Release record')} · ${source.latest_links.documentation ? link(source.latest_links.documentation, 'Version-specific documentation') : 'Version-specific documentation was not published'} · ${link(latest.url, 'GitHub release record')}</p><h3>Host distributions</h3>${table(hosts)}<h3>Target SDKs</h3><p>No separately qualified target SDKs were published for this release. The older SDK profile bundles below are Linux host components, not current target SDKs.</p><h3>Legacy SDK profile bundles</h3>${table(legacySdks)}</section>` : '<section><h2>Latest stable release</h2><p>No stable release is published.</p></section>';
  const example = hosts.find(row => row.os === 'linux' && row.arch === 'x86_64') || hosts[0];
  const verification = example ? `<p>For example, download <code>${escape(example.name)}</code> and its <code>.minisig</code> from the table, then verify the exact archive bytes:</p><pre><code>minisign -Vm ${escape(example.name)} -x ${escape(example.name)}.minisig -P '${escape(key)}'</code></pre><p>The linked SHA-256 file provides an additional digest check. A digest alone does not authenticate a release; verify the signature against the public key above.</p>` : '';
  const developmentHtml = development.length ? `<ul>${development.map(release => `<li>${link(release.url, release.tag)} · ${date(release.published_at)}</li>`).join('')}</ul>` : '<p>No development build is published in the release catalog. Local development distributions are not public release artifacts.</p>';
  const history = releases.length ? `<details><summary>Show all ${releases.length} published releases</summary><ol class="release-history">${releases.map(release => `<li>${link(release.url, release.tag)} <time datetime="${date(release.published_at)}">${date(release.published_at)}</time>${release.prerelease ? ' · prerelease' : ''}</li>`).join('')}</ol></details>` : '<p>No release history is published.</p>';
  const html = `<section aria-labelledby="verification"><h2 id="verification">Signing key and verification</h2><p>The following Minisign public key verifies the legacy release archives listed below. It is the same key embedded in the published Unix and PowerShell installers.</p><pre><code>${escape(key)}</code></pre>${verification}<p>Vix's next release process signs a release manifest with a separately provisioned Ed25519 authority. Its production public key and signed metadata will be listed only when that release is published. The legacy key does not authenticate a future Vix release.</p></section>${latestHtml}<section><h2>Development builds</h2>${developmentHtml}</section><section><h2>Full release history</h2>${history}<p>The public <a href="/downloads/index.json">JSON index</a> contains the release catalog in machine-readable form. Historical releases remain available through their versioned records.</p></section><section><h2>Installer compatibility</h2><p>The <a href="/install.sh">Unix installer</a> and <a href="/install.ps1">PowerShell installer</a> remain available for earlier releases. Their default stable channel requires a separately published channel pointer; inspect the selected version and verification result before installation.</p></section>`;
  return { html, index };
}
