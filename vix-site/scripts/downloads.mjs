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
  const previousGeneration = releases.filter(release => !release.prerelease && major(release) < 3);
  const earlierCurrent = releases.filter(release => !release.prerelease && major(release) >= 3 && release !== current);
  const development = releases.filter(release => release.prerelease && major(release) >= 3 &&
    release.assets.some(asset => asset.size > 0 && asset.name.startsWith('vix-') &&
      !asset.name.startsWith('vix-installer-') && /\.(?:tar\.gz|zip)$/.test(asset.name)));
  const historicalPrereleases = releases.filter(release => release.prerelease && !development.includes(release));
  const legacyKeyValue = await legacyKey(root);
  const verifiedCurrent = new Map(releases.filter(item => !item.prerelease && major(item) >= 3)
    .map(release => [release.tag, verifyCurrentRelease(release, trust)]));
  const rows = current ? verifiedCurrent.get(current.tag) : [];
  const hosts = rows.filter(row => row.kind === 'host').map(row => {
    const [, arch, os] = row.target.match(/^([a-z0-9_]+)-(linux|macos|windows)/);
    return { ...row, os, arch };
  });
  const targets = rows.filter(row => row.kind === 'target-sdk').map(row =>
    ({ ...row, os: row.target, arch: row.target.startsWith('wasm32-') ? 'wasm32' : row.target.split('-')[1] }));
  const installer = current?.assets.find(asset => /^vix-installer-[A-Za-z0-9._-]+\.tar\.gz$/.test(asset.name) &&
    /^sha256:[0-9a-f]{64}$/.test(asset.digest || '')) || null;
  const latestLegacy = previousGeneration[0];
  const legacyRows = latestLegacy ? legacyDistributions(latestLegacy) : { hosts: [], legacySdks: [] };
  const manifest = current?.assets.find(asset => asset.name === 'release-manifest.toml');
  const signature = current?.assets.find(asset => asset.name === 'release-signature.toml');
  const checksums = current?.assets.find(asset => asset.name === 'SHA256SUMS');
  if (current && (!manifest || !signature)) throw new Error('Current stable release lacks verification assets');
  if (source.latest_links?.documentation &&
      source.latest_links.documentation !== `${repository}/tree/${current?.tag}/docs`)
    throw new Error('Invalid version-specific documentation link');

  const index = {
    format: 2, source: source.source, synced_at: source.synced_at,
    signing: { current_release: trust },
    latest_stable: current ? {
      tag: current.tag, published_at: current.published_at, url: current.url,
      notes: current.notes, release_notes: current.url, documentation: '/docs/',
      version_specific_documentation: source.latest_links?.documentation || null,
      installer, manifest: manifest.url, signature: signature.url,
      checksums: checksums?.url || null, host_distributions: hosts, target_sdks: targets,
    } : null,
    development_builds: development,
    archive: { page: '/downloads/archive/', index: '/downloads/archive/index.json' },
  };
  const archiveIndex = {
    format: 1, source: source.source, synced_at: source.synced_at,
    signing: { legacy_minisign_public_key: legacyKeyValue },
    previous_generation: previousGeneration,
    earlier_current_releases: earlierCurrent,
    historical_prereleases: historicalPrereleases,
  };

  const releaseList = items => items.length
    ? `<ol class="release-history">${items.map(release => `<li>${link(release.url, release.tag)} <time datetime="${date(release.published_at)}">${date(release.published_at)}</time></li>`).join('')}</ol>`
    : '<p>No releases are published in this group.</p>';
  const currentHeading = current
    ? `<section><h2>Latest stable release: ${escape(current.tag)}</h2><p>Published <time datetime="${date(current.published_at)}">${date(current.published_at)}</time> · ${link(current.url, 'Release notes')} · ${source.latest_links?.documentation ? link(source.latest_links.documentation, 'Version-specific documentation') : '<a href="/docs/">Current documentation</a> (no version-specific snapshot published)'}</p></section>`
    : '<section><h2>Current stable release</h2><p>No current-generation stable distribution is published.</p></section>';
  const migration = '<aside class="migration-notice" role="note"><h2>Before installing: migrate earlier Vix installations</h2>' +
    '<p>If an earlier Vix release is on your PATH, uninstall that installation before activating the current Vix.cpp release. ' +
    'The signed 2.9.0 CLI supports <code>vix uninstall --dry-run</code> to inspect its plan, followed by <code>vix uninstall</code> for the old CLI. ' +
    'Check <code>vix uninstall --sdk-list</code> and use <code>vix uninstall --sdk-all</code> to remove obsolete SDK profiles if you installed them. Do not use <code>--purge</code> unless you intend to remove local Vix data.</p>' +
    '<p><code>vix uninstall</code> is not a command in the 3.0.0 CLI. If the old command is unavailable, remove the old installation using its original installation method. ' +
    'Run <code>type -a vix</code> afterward and ensure no earlier executable precedes the new one. An isolated old versioned directory that is absent from PATH can remain as an archive.</p></aside>';

  let html = currentHeading + migration;
  if (current) {
    html += '<section><h2>Install the host distribution</h2><p>The host archive includes the Vix.cpp CLI and its matching SDK. ' +
      'The separately listed target SDKs are cross-compilation inputs, not host installers. The published managed installer is available for the listed Linux host:</p>';
    if (installer) {
      const dir = 'vix-installer-' + current.tag.slice(1);
      html += `<p><strong>${link(installer.url, installer.name)}</strong> · ${size(installer.size)} · GitHub asset SHA-256: <code>${escape(installer.digest.slice(7))}</code></p>`;
      html += '<pre><code>' + escape(
        'curl -fL -o ' + installer.name + ' ' + installer.url + '\n' +
        "printf '%s  %s\\n' '" + installer.digest.slice(7) + "' '" + installer.name + "' | sha256sum -c -\n" +
        'mkdir -p ' + dir + '\n' +
        'tar -xzf ' + installer.name + ' -C ' + dir + '\n' +
        './' + dir + '/bin/vix-installer --validate-provisioning\n' +
        './' + dir + '/bin/vix-installer\n' +
        'command -v vix\nvix --version'
      ) + '</code></pre>';
      html += '<p>The installer checks its provisioned release authority, fetches the stable signed manifest and host archive, verifies them, then activates a managed user-local installation. ' +
        'By default it exposes <code>~/.local/bin/vix</code> and stores generations under <code>~/.local/share/vix</code>. ' +
        'Its bootstrap archive is not an entry in the signed release manifest: the SHA-256 above is GitHub asset metadata, while the subsequent distribution is authenticated by the pinned Ed25519 key. ' +
        'For an independently verified bootstrap, use the signed host-archive procedure below.</p>';
    } else {
      html += '<p>No managed installer artifact is published for this release. Verify and extract a host archive directly.</p>';
    }
    html += '<h3>Install from a verified host archive</h3><p>After verifying the archive with the signed manifest, extract it into a versioned directory and run its CLI directly. ' +
      'Add that directory’s <code>bin</code> to PATH only after checking for earlier Vix executables.</p>';
    if (hosts[0]) {
      const host = hosts[0], version = current.tag.slice(1);
      html += '<pre><code>' + escape(
        'mkdir -p "$HOME/.local/opt/vix/' + version + '"\n' +
        'tar -xzf ' + host.name + ' -C "$HOME/.local/opt/vix/' + version + '"\n' +
        '"$HOME/.local/opt/vix/' + version + '/bin/vix" --version'
      ) + '</code></pre>';
    }
    html += '</section>';
    html += '<section><h2>Host distributions</h2><p>Install one host distribution matching the operating system and architecture shown. ' +
      'A compatible C++ compiler and operating-system runtime are still required for development.</p>' + table(hosts, true) + '</section>';
    html += '<section><h2>Target SDKs</h2><p>These archives provide target-side SDK content for cross-compilation. ' +
      'They do not contain a native Vix.cpp CLI or the platform compiler.</p>' + table(targets, true) + '</section>';
    html += `<section><h2>Verify a signed archive</h2><p>The current Ed25519 authority key ID is <code>${escape(trust.key_id)}</code>. Its 32-byte public key is:</p><pre><code>${escape(trust.public_key_hex)}</code></pre>`;
    html += `<p>Download the ${link(manifest.url, 'signed manifest')}, ${link(signature.url, 'signature')}${checksums ? ', and ' + link(checksums.url, 'checksums') : ''} from the same release. Check the public key against a trusted independent source. The <a href="/downloads/verify.mjs">standalone Node.js verifier</a> checks the Ed25519 signature, expected version, signed archive size, and SHA-256 digest. It requires Node.js 20 or newer and does not install anything.</p>`;
    if (hosts[0]) {
      html += '<pre><code>' + escape(
        'curl -fL -o verify.mjs https://vixcpp.com/downloads/verify.mjs\n' +
        'curl -fL -O ' + manifest.url + '\n' +
        'curl -fL -O ' + signature.url + '\n' +
        'curl -fL -O ' + hosts[0].url + '\n' +
        'node verify.mjs ' + trust.key_id + ' ' + trust.public_key_hex + ' ' + current.tag.slice(1) +
        ' release-manifest.toml release-signature.toml ' + hosts[0].name
      ) + '</code></pre>';
    }
    html += '<p>A matching checksum alone detects corruption but does not authenticate the publisher. ' +
      'The signed manifest covers the host and target SDK archives listed above; it does not cover the managed installer bootstrap archive.</p></section>';
  }
  if (development.length) {
    html += '<section><h2>Development builds</h2><p>These current-generation prereleases have actual published distribution artifacts. ' +
      'They are not the stable channel.</p>' + releaseList(development) + '</section>';
  }
  html += '<p>Find previous-generation releases, obsolete SDK profiles, historical prereleases, and the legacy signing key in the ' +
    '<a href="/downloads/archive/">release archive</a>. The current <a href="/downloads/index.json">JSON catalog</a> is generated from the same published release metadata.</p>';

  let archiveHtml = '<section><h2>Previous-generation releases</h2><p>These releases use their own distribution and signing contracts. ' +
    'They are retained for historical access and should not be mixed with the current host installation.</p>';
  if (latestLegacy) {
    archiveHtml += `<h3>Latest previous-generation release: ${link(latestLegacy.url, latestLegacy.tag)}</h3><p>Published ${date(latestLegacy.published_at)}. ${link(latestLegacy.url, 'Release notes')}.</p>`;
    archiveHtml += '<h3>Host archives</h3>' + table(legacyRows.hosts) +
      '<h3>Obsolete SDK profile archives</h3>' + table(legacyRows.legacySdks);
  }
  archiveHtml += '<h3>All previous-generation releases</h3>' + releaseList(previousGeneration) + '</section>';
  archiveHtml += '<section><h2>Legacy signing key</h2><p>The previous-generation installers embed this Minisign key. It verifies the latest 2.9.0 archives shown above. Check each older release’s own signing metadata before use:</p>' +
    `<pre><code>${escape(legacyKeyValue)}</code></pre>`;
  const legacyExample = legacyRows.hosts.find(row => row.os === 'linux' && row.arch === 'x86_64') || legacyRows.hosts[0];
  if (legacyExample) archiveHtml += '<pre><code>' + escape(
    "minisign -Vm " + legacyExample.name + " -x " + legacyExample.name + ".minisig -P '" + legacyKeyValue + "'"
  ) + '</code></pre>';
  archiveHtml += '</section>';
  archiveHtml += '<section><h2>Earlier current-generation releases</h2>' + releaseList(earlierCurrent) + '</section>';
  archiveHtml += '<section><h2>Historical prereleases</h2>' + releaseList(historicalPrereleases) + '</section>';
  archiveHtml += '<p>The <a href="/downloads/archive/index.json">archive JSON index</a> preserves published dates, release notes, exact asset names, sizes, and direct URLs from GitHub. ' +
    '<a href="/downloads/">Return to the current release</a>.</p>';
  return { html, index, archiveHtml, archiveIndex };
}
