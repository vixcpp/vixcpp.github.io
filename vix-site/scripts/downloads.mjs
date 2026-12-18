import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyCurrentRelease } from './verify-current-release.mjs';

const repository = 'https://github.com/vixcpp/vix';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const codePanel = (value, label, language) =>
  `<div class="code-panel code-panel--source"><div class="code-header"><span class="code-label">${escape(label)}</span><span class="code-actions"></span></div>` +
  `<pre class="code-block"><code class="language-${language}">${escape(value)}</code></pre></div>`;
const link = (url, label) => `<a href="${escape(url)}">${escape(label)}</a>`;
const size = bytes => `${(bytes / 1048576).toFixed(2)} MiB`;
const date = value => value?.slice(0, 10) || 'Unknown';
const longDate = value => value ? new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(value)) : 'Publication date unavailable';
const major = release => Number(release.tag.match(/^v(\d+)/)?.[1]);
const osName = value => ({ linux: 'Linux', windows: 'Windows', macos: 'macOS' })[value] || value;
const hostParts = value => {
  const match = value.match(/^(.+?)-(linux|windows|macos)(?:-|$)/);
  return match ? { os: match[2], arch: match[1] } : { os: value, arch: 'Not specified' };
};

function validateRelease(release) {
  if (!/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(release.tag) ||
      !/^\d{4}-\d\d-\d\dT/.test(release.published_at) ||
      release.url !== `${repository}/releases/tag/${release.tag}` ||
      (release.source_tarball_url !== undefined && release.source_tarball_url !== null &&
        release.source_tarball_url !== `https://api.github.com/repos/vixcpp/vix/tarball/${release.tag}`) ||
      (release.source_zipball_url !== undefined && release.source_zipball_url !== null &&
        release.source_zipball_url !== `https://api.github.com/repos/vixcpp/vix/zipball/${release.tag}`) ||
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

function currentTable(rows, target = false, installer = false) {
  if (!rows.length) return '';
  const heading = target ? 'Target' : 'Operating system';
  const body = rows.map(row => {
    const verification = installer
      ? row.digest ? `<a href="/downloads/index.json" title="${escape(row.digest)}">GitHub SHA-256</a> <code>${escape(row.digest.slice(7, 23))}…</code>` : 'No published digest'
      : `<a href="#release-verification" aria-label="Verify ${escape(row.name)}">Verify</a>`;
    return `<tr><td>${escape(target ? row.target : osName(row.os))}</td><td>${escape(row.arch)}</td>` +
      `<td class="download-filename"><a href="${escape(row.url)}" aria-label="Download ${escape(row.name)}">${escape(row.name)}</a></td>` +
      `<td class="download-size">${size(row.size)}</td><td>${verification}</td></tr>`;
  }).join('');
  return `<p class="download-scroll-hint">Scroll horizontally to see every column.</p>` +
    `<div class="download-table-wrap" role="region" aria-label="${target ? 'Standalone target SDKs' : installer ? 'Installers' : 'Host distributions'}" tabindex="0">` +
    `<table class="download-table"><thead><tr><th scope="col">${heading}</th><th scope="col">Architecture</th>` +
    `<th scope="col">Archive</th><th scope="col">Size</th><th scope="col">Verification</th></tr></thead><tbody>${body}</tbody></table></div>`;
}

export async function renderDownloads(root) {
  const source = JSON.parse(await readFile(join(root, 'content/releases.json'), 'utf8'));
  const trust = JSON.parse(await readFile(join(root, 'content/release-trust.json'), 'utf8'));
  const notes = JSON.parse(await readFile(join(root, 'content/downloads-notes.json'), 'utf8'));
  if (!notes || typeof notes !== 'object' || Array.isArray(notes) ||
      Object.entries(notes).some(([tag, item]) => !/^v\d+\.\d+\.\d+$/.test(tag) ||
        typeof item?.type !== 'string' || !item.type ||
        typeof item.summary !== 'string' || !item.summary ||
        (item.changes !== undefined && typeof item.changes !== 'string') ||
        (item.context !== undefined && typeof item.context !== 'string') ||
        (item.host_qualification !== undefined && typeof item.host_qualification !== 'string') ||
        (item.target_qualification !== undefined && typeof item.target_qualification !== 'string') ||
        !Array.isArray(item.bundled_targets) || item.bundled_targets.some(target =>
          typeof target.name !== 'string' || !target.name ||
          typeof target.detail !== 'string' || !target.detail)))
    throw new Error('Invalid Downloads editorial metadata');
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
  const currentNotes = current ? notes[current.tag] : null;
  const hosts = rows.filter(row => row.kind === 'host').map(row => {
    return { ...row, ...hostParts(row.target) };
  });
  const targets = rows.filter(row => row.kind === 'target-sdk').map(row =>
    ({ ...row, os: row.target, arch: row.target.startsWith('wasm32-') ? 'wasm32' : row.target.split('-')[1] }));
  const installers = current?.assets.flatMap(asset => {
    const match = asset.name.match(/^vix-installer-(.+)-(\d+\.\d+\.\d+)\.(?:tar\.gz|zip)$/);
    return match && match[2] === current.tag.slice(1)
      ? [{ ...asset, ...hostParts(match[1]) }] : [];
  }) || [];
  const installer = installers[0] || null;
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
      source_tarball_url: current.source_tarball_url || null,
      source_zipball_url: current.source_zipball_url || null,
      installer, installers, manifest: manifest.url, signature: signature.url,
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
  let html = current
    ? `<section class="release-summary" aria-labelledby="latest-stable"><p class="release-eyebrow">Latest stable release</p>` +
      `<h2 id="latest-stable">Vix ${escape(current.tag.slice(1))}</h2>` +
      `<p class="release-meta">${escape(currentNotes?.type || 'Stable release')} <span aria-hidden="true">·</span> ` +
      `<time datetime="${date(current.published_at)}">${longDate(current.published_at)}</time></p>` +
      (currentNotes ? `<p class="release-lead">${escape(currentNotes.summary)}</p>` : '') +
      (currentNotes?.changes ? `<p>${escape(currentNotes.changes)}</p>` : '') +
      (currentNotes?.context ? `<p class="release-context">${escape(currentNotes.context)}</p>` : '') +
      `<p class="release-links">${link(`/releases/${current.tag}/`, 'Release details')}${link(current.url, 'Official notes')}<a href="/docs/installation/">Installation guide</a>` +
      `<a href="/docs/">Documentation</a><a href="/docs/platforms/">Platform support</a></p></section>`
    : '<section><h2>Latest stable release</h2><p>No current-generation stable distribution is published.</p></section>';
  if (current) {
    html += '<section id="host-distributions"><h2>Host distributions</h2><p>Choose the archive for the computer where you will run Vix. ' +
      'Each complete archive contains the CLI and a matching native SDK.</p>' + currentTable(hosts) +
      '<p class="qualification-note"><strong>Host qualification:</strong> ' +
      (currentNotes?.host_qualification ? escape(currentNotes.host_qualification) + ' ' : 'See the recorded platform qualification. ') +
      '<a href="/docs/platforms/">Read the platform limits</a>.</p></section>';
    if (installers.length) {
      html += '<section><h2>Installers</h2><p>Optional installation packages. Their GitHub SHA-256 digests identify downloaded bytes; ' +
        'the installer bootstrap is outside the signed distribution manifest. <a href="/docs/installation/verification/#installer-bootstrap">Verification details</a>.</p>' +
        currentTable(installers, false, true) + '</section>';
    }
    html += '<section id="included-targets"><h2>Included target SDKs</h2>';
    if (targets.length) {
      html += '<p>This release also publishes the following target SDKs as separate signed artifacts.</p>' + currentTable(targets, true);
    } else if (currentNotes?.bundled_targets.length) {
      html += '<p>The following target SDKs are bundled in every complete host archive. They are not separate downloads.</p>' +
        `<ul class="bundled-targets">${currentNotes.bundled_targets.map(target =>
          `<li><strong>${escape(target.name)}</strong><span>${escape(target.detail)}</span></li>`).join('')}</ul>` +
        (currentNotes.target_qualification ? `<p>${escape(currentNotes.target_qualification)} ` : '<p>') +
        '<a href="/docs/platforms/">Platform qualification details</a>.</p>';
    } else {
      html += `<p>This release does not list standalone target SDK downloads. ${link(current.url, 'Check its release notes')} for included targets.</p>`;
    }
    html += '</section>';
  }
  html += '<section id="previous-releases"><h2>Previous stable releases</h2>';
  if (earlierCurrent.length) {
    html += `<div class="prior-releases">${earlierCurrent.map(release =>
      `<article class="prior-release"><h3>Vix ${escape(release.tag.slice(1))}</h3>` +
      `<p class="release-meta">${escape(notes[release.tag]?.type || 'Stable release')} <span aria-hidden="true">·</span> ` +
      `<time datetime="${date(release.published_at)}">${longDate(release.published_at)}</time></p>` +
      (notes[release.tag] ? `<p>${escape(notes[release.tag].summary)}</p>` : '') +
      `<p class="release-links">${link(`/releases/${release.tag}/`, 'Release details')}${link(release.url, 'Official notes')}${link(`${release.url}#assets`, 'Download files')}</p></article>`
    ).join('')}</div>`;
  } else html += '<p>No earlier Vix 3 stable release is listed.</p>';
  html += '</section>';
  html += '<section id="install-and-upgrade"><h2>Install or upgrade</h2><p>Follow the ' +
    '<a href="/docs/installation/">installation guide</a> for archive extraction and host prerequisites. ' +
    'Before replacing an existing installation, use the <a href="/docs/installation/migration/">migration guide</a> to identify the CLI on your PATH and protect your project files.</p>' +
    '<p>The Vix 3.0.0 CLI does not provide <code>vix uninstall</code>. Vix 2.9 has a different removal procedure. ' +
    'Do not use <code>--purge</code> for an ordinary upgrade.</p></section>';
  if (current) {
    html += `<section id="release-verification"><h2>Verify your download</h2><p>Download the archive, manifest, and signature from the same release. ` +
      `The <a href="/docs/installation/verification/">verification guide</a> explains how to check the Ed25519 signature, ` +
      `then compare the archive's signed size and SHA-256 digest. A checksum alone does not establish publisher identity.</p>` +
      `<p class="release-links">${link(manifest.url, 'Release manifest')}${link(signature.url, 'Ed25519 signature')}` +
      `${checksums ? link(checksums.url, 'SHA-256 checksums') : ''}<a href="/downloads/verify.mjs">Verification script</a></p>` +
      `<p class="release-key">Public authority <code>${escape(trust.key_id)}</code>: <code>${escape(trust.public_key_hex)}</code></p>` +
      `<p>Check the public key through an independent trusted channel before relying on a newly downloaded site or script.</p></section>`;
    html += `<section><h2>Source code</h2><p class="release-links">${current.source_tarball_url ? link(current.source_tarball_url, 'GitHub source (.tar.gz)') : ''}${current.source_zipball_url ? link(current.source_zipball_url, 'GitHub source (.zip)') : ''}${link(`${repository}/tree/${current.tag}`, 'Tagged repository')}</p>` +
      '<p>GitHub generates source archives from the release tag. They are separate from the signed Vix distributions.</p></section>';
  }
  if (development.length) {
    html += '<section><h2>Development builds</h2><p>Published prerelease distributions for the current generation.</p>' +
      releaseList(development) + '</section>';
  }
  html += '<section class="download-secondary"><h2>Complete release history</h2><p><a href="/releases/">Read the release history</a> for version-specific information, or ' +
    '<a href="/downloads/archive/">browse the artifact archive</a> for older distributions and signing information. ' +
    'Vix 2.x uses a different signing contract from Vix 3.x.</p>' +
    '<p><a href="/downloads/index.json">Machine-readable JSON catalog</a></p></section>';

  let archiveHtml = '<section><h2>Previous-generation releases</h2><p>These releases use their own distribution and signing contracts. ' +
    'They are retained for historical access and should not be mixed with the current host installation.</p>';
  if (latestLegacy) {
    archiveHtml += `<h3>Latest previous-generation release: ${link(latestLegacy.url, latestLegacy.tag)}</h3><p>Published ${date(latestLegacy.published_at)}. ${link(latestLegacy.url, 'Release notes')}.</p>`;
    archiveHtml += '<h3>Host archives</h3>' + table(legacyRows.hosts) +
      '<h3>Previous-generation SDK profile archives</h3>' + table(legacyRows.legacySdks);
  }
  archiveHtml += '<h3>All previous-generation releases</h3>' + releaseList(previousGeneration) + '</section>';
  archiveHtml += '<section><h2>Legacy signing key</h2><p>The previous-generation installers embed this Minisign key. It verifies the latest 2.9.0 archives shown above. Check each older release’s own signing metadata before use:</p>' +
    codePanel(legacyKeyValue, 'Text', 'text');
  const legacyExample = legacyRows.hosts.find(row => row.os === 'linux' && row.arch === 'x86_64') || legacyRows.hosts[0];
  if (legacyExample) archiveHtml += codePanel(
    "minisign -Vm " + legacyExample.name + " -x " + legacyExample.name + ".minisig -P '" + legacyKeyValue + "'",
    'Shell', 'bash',
  );
  archiveHtml += '</section>';
  archiveHtml += '<section><h2>Earlier current-generation releases</h2>' + releaseList(earlierCurrent) + '</section>';
  archiveHtml += '<section><h2>Historical prereleases</h2>' + releaseList(historicalPrereleases) + '</section>';
  archiveHtml += '<p>The <a href="/downloads/archive/index.json">archive JSON index</a> preserves published dates, release notes, exact asset names, sizes, and direct URLs from GitHub. ' +
    '<a href="/downloads/">Return to the current release</a>.</p>';
  return { html, index, archiveHtml, archiveIndex, catalog: { releases, trust, notes, verifiedCurrent } };
}
