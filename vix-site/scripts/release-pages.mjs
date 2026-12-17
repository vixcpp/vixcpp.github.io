import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadStatuses, statusLabel } from './status-system.mjs';

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const link = (url, label) => `<a href="${escape(url)}">${escape(label)}</a>`;
const repo = 'https://github.com/vixcpp';
const route = tag => `/releases/${tag}/`;
const longDate = value => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(value));
const shortDate = value => value.slice(0, 10);
const size = bytes => `${(bytes / 1048576).toFixed(2)} MiB`;
const hostParts = value => {
  const match = /^(aarch64|x86_64)-(linux|macos|windows)(?:-([a-z0-9_]+))?$/.exec(value);
  if (!match) return [value, 'Not specified'];
  const os = { linux: 'Linux', macos: 'macOS', windows: 'Windows' }[match[2]];
  const arch = { aarch64: 'ARM64', x86_64: 'x86-64' }[match[1]];
  return [match[3] ? `${os} ${match[3].toUpperCase()}` : os, arch];
};
const kind = release => {
  const match = /^v(\d+)\.(\d+)\.(\d+)(?:-.+)?$/.exec(release.tag);
  if (release.prerelease || release.tag.includes('-')) return 'Prerelease';
  if (Number(match[3])) return 'Maintenance release';
  if (Number(match[2])) return 'Minor release';
  return 'Major release';
};
const section = (heading, body) => `<section><h2>${escape(heading)}</h2>${body}</section>`;
const table = (headers, rows, label) => `<p class="release-scroll-hint">Scroll horizontally to see every column.</p><div class="release-table-wrap" role="region" aria-label="${escape(label)}" tabindex="0"><table class="release-table"><thead><tr>${headers.map(name => `<th scope="col">${escape(name)}</th>`).join('')}</tr></thead><tbody>${rows.map(cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

function validateDetails(details, releases, statuses) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) throw new Error('Invalid release details');
  const tags = new Set(releases.map(item => item.tag));
  for (const [tag, item] of Object.entries(details)) {
    if (!tags.has(tag) || !item || typeof item !== 'object' || Array.isArray(item) ||
        !['source_commit', 'cli_commit', 'engine_commit'].every(key => /^[0-9a-f]{40}$/.test(item[key])) ||
        typeof item.summary !== 'string' || !item.summary.trim() ||
        !Array.isArray(item.sections) || !item.sections.length ||
        item.sections.some(entry => typeof entry.title !== 'string' || !entry.title.trim() ||
          (!Array.isArray(entry.items) && !Array.isArray(entry.paragraphs)) ||
          (entry.items && (!Array.isArray(entry.items) || entry.items.some(text => typeof text !== 'string' || !text.trim()))) ||
          (entry.paragraphs && (!Array.isArray(entry.paragraphs) || entry.paragraphs.some(text => typeof text !== 'string' || !text.trim())))) ||
        (item.changes && (!Array.isArray(item.changes) || item.changes.some(change =>
          !/^[a-z]+(?:-[a-z]+)*$/.test(change.id) ||
          typeof change.title !== 'string' || !change.title.trim() || typeof change.component !== 'string' ||
          !Array.isArray(change.paragraphs) || change.paragraphs.some(text => typeof text !== 'string' || !text.trim()) ||
          !Array.isArray(change.links) || change.links.some(item => typeof item.label !== 'string' ||
            !/^\/docs\/[a-z0-9_/-]+\/(?:#[a-z0-9-]+)?$/.test(item.url))))) ||
        !Array.isArray(item.qualification) || item.qualification.some(row =>
          !['area', 'status', 'scope'].every(key => typeof row[key] === 'string' && row[key].trim()) ||
          statuses.get(row.status)?.category !== 'qualification'))
      throw new Error(`Invalid authored release details: ${tag}`);
  }
}

function detailSections(detail) {
  return detail.sections.map(entry => section(entry.title,
    (entry.paragraphs || []).map(text => `<p>${escape(text)}</p>`).join('') +
    (entry.items?.length ? `<ul>${entry.items.map(text => `<li>${escape(text)}</li>`).join('')}</ul>` : ''))).join('');
}
function changeSections(detail) {
  if (!detail.changes?.length) return '';
  return section('Corrections', detail.changes.map(change =>
    `<article class="release-change"><h3>${escape(change.title)}</h3><p class="release-component">${escape(change.component)}</p>` +
    change.paragraphs.map(text => `<p>${escape(text)}</p>`).join('') +
    `<p class="release-doc-links">${change.links.map(item => link(item.url, item.label)).join(' · ')}</p></article>`).join(''));
}

function history(releases, details) {
  const stable = releases.find(item => !item.prerelease);
  let html = '<h1>Vix release history</h1><p>Publication dates and files come from the official GitHub release catalog. A release record does not establish a support period. ' +
    'Use <a href="/downloads/">Downloads</a> to choose the latest complete distribution. ' +
    '<a href="/docs/project/maintenance/">Maintenance policy</a> is recorded separately. ' +
    '<a href="/releases/schedule/">Release schedule</a> shows planned windows without treating them as published releases.</p>';
  html += `<section class="release-latest"><p class="release-eyebrow">Latest stable release</p><h2>${link(route(stable.tag), `Vix ${stable.tag.slice(1)}`)}</h2>` +
    `<p class="release-meta">${kind(stable)} · <time datetime="${shortDate(stable.published_at)}">${longDate(stable.published_at)}</time></p>` +
    (details[stable.tag] ? `<p>${escape(details[stable.tag].summary)}</p>` : '') + '</section>';
  const series = new Map();
  for (const release of releases) {
    const major = Number(release.tag.match(/^v(\d+)/)[1]);
    if (!series.has(major)) series.set(major, []);
    series.get(major).push(release);
  }
  for (const [major, items] of series) {
    const rows = items.map(release => [
      link(route(release.tag), `Vix ${release.tag.slice(1)}`),
      `<time datetime="${shortDate(release.published_at)}">${longDate(release.published_at)}</time>`,
      escape(kind(release)),
      details[release.tag] ? escape(details[release.tag].summary) :
        release.notes ? 'Official notes available' : 'Publication metadata only',
    ]);
    const heading = major >= 3 ? `Vix ${major} series` : `Earlier Vix ${major} releases`;
    html += major >= 3 ? section(heading, table(['Version', 'Published', 'Type', 'Record'], rows, heading)) :
      `<details class="release-series"><summary>${escape(heading)} <span>(${items.length} releases)</span></summary>${table(['Version', 'Published', 'Type', 'Record'], rows, heading)}</details>`;
  }
  html += '<p>Older releases may have limited notes or no downloadable files in the current GitHub record. ' +
    'Their pages show the metadata that is available without assigning a support status. ' +
    '<a href="/downloads/archive/">Browse the artifact archive</a> for earlier distribution and signing information.</p>';
  return { route: '/releases/', title: 'Vix release history', description: 'Official Vix release dates, versions, notes, and published files.', html,
    text: `Vix release history. Latest stable ${stable.tag}. ` + releases.map(item => `${item.tag} ${shortDate(item.published_at)}`).join(' ') };
}

function releasePage(release, latest, detail, notes, verifiedRows, statuses) {
  const tag = release.tag;
  const current = !!verifiedRows;
  const sequence = current ? Number(release.manifest_text.match(/^sequence = (\d+)$/m)?.[1]) : null;
  if (current && !Number.isSafeInteger(sequence)) throw new Error(`Verified release has no sequence: ${tag}`);
  const position = release === latest ? 'Latest stable release' : release.prerelease ? 'Historical prerelease' : 'Previous published release';
  const summary = detail?.summary || (release.notes ? 'Official release notes are available on GitHub.' : 'Only publication metadata is available for this version.');
  let html = `<nav class="release-breadcrumb" aria-label="Release navigation"><a href="/releases/">Release history</a> / Vix ${escape(tag.slice(1))}</nav>` +
    `<header class="release-heading"><h1>Vix ${escape(tag.slice(1))}</h1>` +
    `<p class="release-meta">${escape(kind(release))} · <time datetime="${shortDate(release.published_at)}">${longDate(release.published_at)}</time> · ${escape(position)}</p>` +
    `<p class="release-intro">${escape(summary)}</p></header>`;
  if (detail) {
    if (detail.changes?.length) {
      html += detailSections({ sections: detail.sections.slice(0, 1) });
      html += changeSections(detail);
      html += detailSections({ sections: detail.sections.slice(1) });
    } else html += detailSections(detail);
    if (tag === 'v3.0.0') html += '<p>Read the <a href="/releases/v3.0.1/">Vix 3.0.1 corrections</a> and the linked API contracts for the affected operations.</p>';
    if (tag === 'v3.0.1') html += '<p>Compare this release with <a href="/releases/v3.0.0/">Vix 3.0.0</a>.</p>';
  }
  if (current) {
    const hosts = verifiedRows.filter(row => row.kind === 'host');
    if (detail?.qualification?.length) html += section('Platform qualification',
      '<p>A published archive and an included SDK do not imply every host and target combination was tested. ' +
      '<a href="/docs/platforms/">Read the platform requirements</a>. ' +
      '<a href="/docs/statuses/#qualification-status">What the status labels mean</a>.</p>' +
      table(['Area', 'Status', 'Recorded scope'], detail.qualification.map(row =>
        [escape(row.area), statusLabel(statuses, row.status, 'qualification'), escape(row.scope)]), 'Platform qualification'));
    const targets = verifiedRows.filter(row => row.kind === 'target-sdk');
    if (!targets.length && notes?.bundled_targets?.length) html += section('Included target SDKs',
      '<p>These SDKs are bundled in each complete host archive. They are not separate release assets.</p>' +
      `<ul class="release-targets">${notes.bundled_targets.map(item => `<li><strong>${escape(item.name)}</strong><span>${escape(item.detail)}</span></li>`).join('')}</ul>`);
    const related = tag === 'v3.0.0' ?
      '<p>For affected behavior, read the <a href="/docs/reference/files/functions/copy_file/">copy_file() contract</a>, ' +
      '<a href="/docs/reference/files/functions/remove_tree/">remove_tree() contract</a>, ' +
      '<a href="/docs/domains/http/shutdown-and-closure/">HTTP closure guide</a>, and ' +
      '<a href="/docs/reference/network/types/tcplistener/">TcpListener reference</a>.</p>' : '';
    html += section('Related documentation', related + '<p><a href="/docs/installation/migration/">Migration guide</a> · <a href="/docs/project/compatibility/">Compatibility policy</a> · <a href="/docs/">Documentation</a> · <a href="/downloads/">Choose an installation</a></p>');
    html += section('Complete host distributions', '<p>These filenames and byte sizes agree with the verified signed release manifest. Choose the host where Vix will run.</p>' +
      table(['Operating system', 'Architecture', 'Archive', 'Size'], hosts.map(row => [
        ...hostParts(row.target).map(escape), link(row.url, row.name), size(row.size)]), 'Complete host distributions'));
    if (targets.length) html += section('Target SDK downloads', table(['Target', 'Archive', 'Size'], targets.map(row =>
      [escape(row.target), link(row.url, row.name), size(row.size)]), 'Target SDK downloads'));
    const manifest = release.assets.find(asset => asset.name === 'release-manifest.toml');
    const signature = release.assets.find(asset => asset.name === 'release-signature.toml');
    const sums = release.assets.find(asset => asset.name === 'SHA256SUMS');
    html += section('Verify this release', '<p>Verify the Ed25519 signature against the Vix release authority, then compare the archive with the signed size and SHA-256 digest. ' +
      '<a href="/docs/installation/verification/">Follow the verification guide</a>.</p>' +
      `<p class="release-actions">${link(manifest.url, 'Signed manifest')}${link(signature.url, 'Signature')}${sums ? link(sums.url, 'SHA-256 checksums') : ''}</p>`);
  } else {
    const assets = release.assets.filter(asset => !/\.(?:minisig|sha256)$/.test(asset.name));
    if (assets.length) html += section('Published files', '<p>These are the files currently listed on the official GitHub release. Check that release’s signing information before using historical binaries.</p>' +
      table(['File', 'Size', 'Verification files'], assets.map(asset => {
        const sig = release.assets.find(item => item.name === `${asset.name}.minisig`);
        const sum = release.assets.find(item => item.name === `${asset.name}.sha256`);
        return [link(asset.url, asset.name), size(asset.size), [sig ? link(sig.url, 'Minisign signature') : '', sum ? link(sum.url, 'SHA-256 file') : ''].filter(Boolean).join(' · ') || 'Not listed'];
      }), 'Published files'));
    else html += section('Published files', '<p>No downloadable files are listed in the current GitHub release record.</p>');
    if (release.assets.some(asset => asset.name.endsWith('.minisig'))) html += '<p>Minisign signatures are listed with applicable files. ' +
      'Use the signing key and instructions for this release; the current Vix 3 Ed25519 authority does not verify these files.</p>';
  }
  const sourceLinks = [release.source_tarball_url ? link(release.source_tarball_url, 'GitHub source (.tar.gz)') : '',
    release.source_zipball_url ? link(release.source_zipball_url, 'GitHub source (.zip)') : ''].filter(Boolean);
  if (sourceLinks.length) html += section('Source archives', `<p class="release-actions">${sourceLinks.join('')}</p>` +
    '<p>GitHub generates these archives from the tag. They are separate from Vix-signed binary distributions.</p>');
  if (detail) {
    const identities = [['Source commit', `${repo}/vix/commit/${detail.source_commit}`, detail.source_commit],
      ['CLI revision', `${repo}/cli/commit/${detail.cli_commit}`, detail.cli_commit],
      ['Engine revision', `${repo}/engine/commit/${detail.engine_commit}`, detail.engine_commit]];
    html += section('Technical release identity', `<dl class="release-identity">${identities.map(([label, url, value]) =>
      `<div><dt>${escape(label)}</dt><dd><code>${link(url, value)}</code></dd></div>`).join('')}` +
      `<div><dt>Signed release sequence</dt><dd>${sequence}</dd></div></dl><p>${link(release.url, 'GitHub release record')}</p>`);
  }
  html += '<p class="release-end"><a href="/releases/">All releases</a> · <a href="/docs/installation/migration/">Migration guide</a></p>';
  return { route: route(tag), title: `Vix ${tag.slice(1)} release`,
    description: `${kind(release)} published ${longDate(release.published_at)}. ${summary}`,
    html, text: `Vix ${tag.slice(1)} ${longDate(release.published_at)} ${summary} ` +
      [...(detail?.sections || []).flatMap(entry => [entry.title, ...(entry.paragraphs || []), ...(entry.items || [])]),
        ...(detail?.changes || []).flatMap(entry => [entry.title, ...entry.paragraphs])].join(' ').slice(0, 18000) };
}

export async function renderReleasePages(root, catalog) {
  const { releases, notes, verifiedCurrent } = catalog;
  const statuses = await loadStatuses(root);
  const details = JSON.parse(await readFile(join(root, 'content/release-details.json'), 'utf8'));
  validateDetails(details, releases, statuses);
  const latest = releases.find(item => !item.prerelease);
  if (!latest) throw new Error('Release history needs a published stable release');
  const pages = [history(releases, details), ...releases.map(release =>
    releasePage(release, latest, details[release.tag], notes[release.tag], verifiedCurrent.get(release.tag), statuses))];
  if (new Set(pages.map(page => page.route)).size !== pages.length) throw new Error('Duplicate release route');
  return pages;
}
