import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadStatuses, statusLabel } from './status-system.mjs';

const french = JSON.parse(await readFile(new URL('../src/i18n/release-pages-fr.json', import.meta.url), 'utf8'));
const phrase = (locale, key, english) => {
  if (locale === 'en') return english;
  if (locale !== 'fr' || typeof french[key] !== 'string' || !french[key].trim())
    throw new Error(`Missing release translation: ${key}`);
  return french[key];
};

const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const link = (url, label) => `<a href="${escape(url)}">${escape(label)}</a>`;
const repo = 'https://github.com/vixcpp';
const route = tag => `/releases/${tag}/`;
const longDate = (value, locale = 'en') => {
  const date = new Intl.DateTimeFormat(locale === 'fr' ? 'fr-FR' : 'en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(value));
  return locale === 'fr' ? date.replace(/^1 /, '1er ') : date;
};
const shortDate = value => value.slice(0, 10);
const size = bytes => `${(bytes / 1048576).toFixed(2)} MiB`;
const hostParts = (value, locale = 'en') => {
  const match = /^(aarch64|x86_64)-(linux|macos|windows)(?:-([a-z0-9_]+))?$/.exec(value);
  if (!match) return [value, phrase(locale, 'notSpecified', 'Not specified')];
  const os = { linux: 'Linux', macos: 'macOS', windows: 'Windows' }[match[2]];
  const arch = { aarch64: 'ARM64', x86_64: 'x86-64' }[match[1]];
  return [match[3] ? `${os} ${match[3].toUpperCase()}` : os, arch];
};
const kind = (release, locale = 'en') => {
  const match = /^v(\d+)\.(\d+)\.(\d+)(?:-.+)?$/.exec(release.tag);
  if (release.prerelease || release.tag.includes('-')) return phrase(locale, 'prerelease', 'Prerelease');
  if (Number(match[3])) return phrase(locale, 'maintenanceRelease', 'Maintenance release');
  if (Number(match[2])) return phrase(locale, 'minorRelease', 'Minor release');
  return phrase(locale, 'majorRelease', 'Major release');
};
const section = (heading, body) => `<section><h2>${escape(heading)}</h2>${body}</section>`;
const table = (headers, rows, label, locale = 'en') => `<p class="release-scroll-hint">${phrase(locale, 'scrollHint', 'Scroll horizontally to see every column.')}</p><div class="release-table-wrap" role="region" aria-label="${escape(label)}" tabindex="0"><table class="release-table"><thead><tr>${headers.map(name => `<th scope="col">${escape(name)}</th>`).join('')}</tr></thead><tbody>${rows.map(cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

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
function changeSections(detail, locale = 'en') {
  if (!detail.changes?.length) return '';
  return section(phrase(locale, 'corrections', 'Corrections'), detail.changes.map(change =>
    `<article class="release-change"><h3>${escape(change.title)}</h3><p class="release-component">${escape(change.component)}</p>` +
    change.paragraphs.map(text => `<p>${escape(text)}</p>`).join('') +
    `<p class="release-doc-links">${change.links.map(item => link(item.url, item.label)).join(' · ')}</p></article>`).join(''));
}

function history(releases, details, locale = 'en') {
  const stable = releases.find(item => !item.prerelease);
  let html = `<h1>${phrase(locale, 'historyHeading', 'Vix release history')}</h1><p>${phrase(locale, 'historyIntro1', 'Publication dates and files come from the official GitHub release catalog. A release record does not establish a support period. ')}` +
    `${phrase(locale, 'historyIntro2', 'Use ')}<a href="/downloads/">${phrase(locale, 'downloads', 'Downloads')}</a>${phrase(locale, 'historyIntro3', ' to choose the latest complete distribution. ')}` +
    `<a href="/docs/project/maintenance/">${phrase(locale, 'maintenancePolicy', 'Maintenance policy')}</a>${phrase(locale, 'historyIntro4', ' is recorded separately. ')}` +
    `<a href="/releases/schedule/">${phrase(locale, 'releaseSchedule', 'Release schedule')}</a>${phrase(locale, 'historyIntro5', ' shows planned windows without treating them as published releases.')}</p>`;
  html += `<section class="release-latest"><p class="release-eyebrow">${phrase(locale, 'latestStable', 'Latest stable release')}</p><h2>${link(route(stable.tag), `Vix ${stable.tag.slice(1)}`)}</h2>` +
    `<p class="release-meta">${kind(stable, locale)} · <time datetime="${shortDate(stable.published_at)}">${longDate(stable.published_at, locale)}</time></p>` +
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
      `<time datetime="${shortDate(release.published_at)}">${longDate(release.published_at, locale)}</time>`,
      escape(kind(release, locale)),
      details[release.tag] ? escape(details[release.tag].summary) :
        release.notes ? phrase(locale, 'notesAvailable', 'Official notes available') : phrase(locale, 'metadataOnly', 'Publication metadata only'),
    ]);
    const heading = locale === 'fr' ? major >= 3 ? `Série Vix ${major}` : `Anciennes versions de Vix ${major}` :
      major >= 3 ? `Vix ${major} series` : `Earlier Vix ${major} releases`;
    const columns = [phrase(locale, 'version', 'Version'), phrase(locale, 'published', 'Published'), phrase(locale, 'type', 'Type'), phrase(locale, 'record', 'Record')];
    html += major >= 3 ? section(heading, table(columns, rows, heading, locale)) :
      `<details class="release-series"><summary>${escape(heading)} <span>(${items.length} ${phrase(locale, 'releases', 'releases')})</span></summary>${table(columns, rows, heading, locale)}</details>`;
  }
  html += `<p>${phrase(locale, 'historyOutro1', 'Older releases may have limited notes or no downloadable files in the current GitHub record. ')}` +
    `${phrase(locale, 'historyOutro2', 'Their pages show the metadata that is available without assigning a support status. ')}` +
    `<a href="/downloads/archive/">${phrase(locale, 'browseArchive', 'Browse the artifact archive')}</a>${phrase(locale, 'historyOutro3', ' for earlier distribution and signing information.')}</p>`;
  return { route: '/releases/', title: phrase(locale, 'historyHeading', 'Vix release history'), description: phrase(locale, 'historyDescription', 'Official Vix release dates, versions, notes, and published files.'), html,
    text: `${phrase(locale, 'historyHeading', 'Vix release history')}. ${locale === 'fr' ? phrase(locale, 'latestStable', 'Latest stable release') : 'Latest stable'} ${stable.tag}. ` + releases.map(item => `${item.tag} ${shortDate(item.published_at)}`).join(' ') };
}

function releasePage(release, latest, detail, notes, verifiedRows, statuses, locale = 'en') {
  const t = (key, english) => phrase(locale, key, english);
  const tag = release.tag;
  const current = !!verifiedRows;
  const sequence = current ? Number(release.manifest_text.match(/^sequence = (\d+)$/m)?.[1]) : null;
  if (current && !Number.isSafeInteger(sequence)) throw new Error(`Verified release has no sequence: ${tag}`);
  const position = release === latest ? t('latestStable', 'Latest stable release') : release.prerelease ? t('historicalPrerelease', 'Historical prerelease') : t('previousRelease', 'Previous published release');
  const summary = detail?.summary || (release.notes ? t('githubNotes', 'Official release notes are available on GitHub.') : t('metadataOnlySummary', 'Only publication metadata is available for this version.'));
  let html = `<nav class="release-breadcrumb" aria-label="${t('releaseNavigation', 'Release navigation')}"><a href="/releases/">${t('releaseHistory', 'Release history')}</a> / Vix ${escape(tag.slice(1))}</nav>` +
    `<header class="release-heading"><h1>Vix ${escape(tag.slice(1))}</h1>` +
    `<p class="release-meta">${escape(kind(release, locale))} · <time datetime="${shortDate(release.published_at)}">${longDate(release.published_at, locale)}</time> · ${escape(position)}</p>` +
    `<p class="release-intro">${escape(summary)}</p></header>`;
  if (detail) {
    if (detail.changes?.length) {
      html += detailSections({ sections: detail.sections.slice(0, 1) });
      html += changeSections(detail, locale);
      html += detailSections({ sections: detail.sections.slice(1) });
    } else html += detailSections(detail);
    if (tag === 'v3.0.0') html += `<p>${t('readThe', 'Read the ')}<a href="/releases/v3.0.1/">${t('v301Corrections', 'Vix 3.0.1 corrections')}</a>${t('linkedContracts', ' and the linked API contracts for the affected operations.')}</p>`;
    if (tag === 'v3.0.1') html += `<p>${t('compareWith', 'Compare this release with ')}<a href="/releases/v3.0.0/">Vix 3.0.0</a>.</p>`;
  }
  if (current) {
    const hosts = verifiedRows.filter(row => row.kind === 'host');
    if (detail?.qualification?.length) html += section(t('platformQualification', 'Platform qualification'),
      `<p>${t('qualificationIntro', 'A published archive and an included SDK do not imply every host and target combination was tested. ')}` +
      `<a href="/docs/platforms/">${t('readPlatformRequirements', 'Read the platform requirements')}</a>. ` +
      `<a href="/docs/statuses/#qualification-status">${t('statusMeaning', 'What the status labels mean')}</a>.</p>` +
      table([t('area', 'Area'), t('status', 'Status'), t('recordedScope', 'Recorded scope')], detail.qualification.map(row =>
        [escape(row.area), statusLabel(statuses, row.status, 'qualification', locale), escape(row.scope)]), t('platformQualification', 'Platform qualification'), locale));
    const targets = verifiedRows.filter(row => row.kind === 'target-sdk');
    if (!targets.length && notes?.bundled_targets?.length) html += section(t('includedTargetSdks', 'Included target SDKs'),
      `<p>${t('bundledSdkNotice', 'These SDKs are bundled in each complete host archive. They are not separate release assets.')}</p>` +
      `<ul class="release-targets">${notes.bundled_targets.map(item => `<li><strong>${escape(item.name)}</strong><span>${escape(item.detail)}</span></li>`).join('')}</ul>`);
    const related = tag === 'v3.0.0' ?
      `<p>${t('affectedBehavior', 'For affected behavior, read the ')}<a href="/docs/reference/files/functions/copy_file/">${t('copyContract', 'copy_file() contract')}</a>, ` +
      `<a href="/docs/reference/files/functions/remove_tree/">${t('removeContract', 'remove_tree() contract')}</a>, ` +
      `<a href="/docs/domains/http/shutdown-and-closure/">${t('httpClosureGuide', 'HTTP closure guide')}</a>, ${t('and', 'and')} ` +
      `<a href="/docs/reference/network/types/tcplistener/">${t('listenerReference', 'TcpListener reference')}</a>.</p>` : '';
    html += section(t('relatedDocumentation', 'Related documentation'), related + `<p><a href="/docs/installation/migration/">${t('migrationGuide', 'Migration guide')}</a> · <a href="/docs/project/compatibility/">${t('compatibilityPolicy', 'Compatibility policy')}</a> · <a href="/docs/">${t('documentation', 'Documentation')}</a> · <a href="/downloads/">${t('chooseInstallation', 'Choose an installation')}</a></p>`);
    html += section(t('completeHostDistributions', 'Complete host distributions'), `<p>${t('hostDistributionIntro', 'These filenames and byte sizes agree with the verified signed release manifest. Choose the host where Vix will run.')}</p>` +
      table([t('operatingSystem', 'Operating system'), t('architecture', 'Architecture'), t('archive', 'Archive'), t('size', 'Size')], hosts.map(row => [
        ...hostParts(row.target, locale).map(escape), link(row.url, row.name), size(row.size)]), t('completeHostDistributions', 'Complete host distributions'), locale));
    if (targets.length) html += section(t('targetSdkDownloads', 'Target SDK downloads'), table([t('target', 'Target'), t('archive', 'Archive'), t('size', 'Size')], targets.map(row =>
      [escape(row.target), link(row.url, row.name), size(row.size)]), t('targetSdkDownloads', 'Target SDK downloads'), locale));
    const manifest = release.assets.find(asset => asset.name === 'release-manifest.toml');
    const signature = release.assets.find(asset => asset.name === 'release-signature.toml');
    const sums = release.assets.find(asset => asset.name === 'SHA256SUMS');
    html += section(t('verifyRelease', 'Verify this release'), `<p>${t('verificationIntro', 'Verify the Ed25519 signature against the Vix release authority, then compare the archive with the signed size and SHA-256 digest. ')}` +
      `<a href="/docs/installation/verification/">${t('followVerification', 'Follow the verification guide')}</a>.</p>` +
      `<p class="release-actions">${link(manifest.url, t('signedManifest', 'Signed manifest'))}${link(signature.url, t('signature', 'Signature'))}${sums ? link(sums.url, t('checksums', 'SHA-256 checksums')) : ''}</p>`);
  } else {
    const assets = release.assets.filter(asset => !/\.(?:minisig|sha256)$/.test(asset.name));
    if (assets.length) html += section(t('publishedFiles', 'Published files'), `<p>${t('publishedFilesIntro', 'These are the files currently listed on the official GitHub release. Check that release’s signing information before using historical binaries.')}</p>` +
      table([t('file', 'File'), t('size', 'Size'), t('verificationFiles', 'Verification files')], assets.map(asset => {
        const sig = release.assets.find(item => item.name === `${asset.name}.minisig`);
        const sum = release.assets.find(item => item.name === `${asset.name}.sha256`);
        return [link(asset.url, asset.name), size(asset.size), [sig ? link(sig.url, t('minisignSignature', 'Minisign signature')) : '', sum ? link(sum.url, t('sha256File', 'SHA-256 file')) : ''].filter(Boolean).join(' · ') || t('notListed', 'Not listed')];
      }), t('publishedFiles', 'Published files'), locale));
    else html += section(t('publishedFiles', 'Published files'), `<p>${t('noFiles', 'No downloadable files are listed in the current GitHub release record.')}</p>`);
    if (release.assets.some(asset => asset.name.endsWith('.minisig'))) html += `<p>${t('minisignNotice1', 'Minisign signatures are listed with applicable files. ')}` +
      `${t('minisignNotice2', 'Use the signing key and instructions for this release; the current Vix 3 Ed25519 authority does not verify these files.')}</p>`;
  }
  const sourceLinks = [release.source_tarball_url ? link(release.source_tarball_url, t('githubTarball', 'GitHub source (.tar.gz)')) : '',
    release.source_zipball_url ? link(release.source_zipball_url, t('githubZipball', 'GitHub source (.zip)')) : ''].filter(Boolean);
  if (sourceLinks.length) html += section(t('sourceArchives', 'Source archives'), `<p class="release-actions">${sourceLinks.join('')}</p>` +
    `<p>${t('sourceArchiveNotice', 'GitHub generates these archives from the tag. They are separate from Vix-signed binary distributions.')}</p>`);
  if (detail) {
    const identities = [[t('sourceCommit', 'Source commit'), `${repo}/vix/commit/${detail.source_commit}`, detail.source_commit],
      [t('cliRevision', 'CLI revision'), `${repo}/cli/commit/${detail.cli_commit}`, detail.cli_commit],
      [t('engineRevision', 'Engine revision'), `${repo}/engine/commit/${detail.engine_commit}`, detail.engine_commit]];
    html += section(t('technicalIdentity', 'Technical release identity'), `<dl class="release-identity">${identities.map(([label, url, value]) =>
      `<div><dt>${escape(label)}</dt><dd><code>${link(url, value)}</code></dd></div>`).join('')}` +
      `<div><dt>${t('signedSequence', 'Signed release sequence')}</dt><dd>${sequence}</dd></div></dl><p>${link(release.url, t('githubRecord', 'GitHub release record'))}</p>`);
  }
  html += `<p class="release-end"><a href="/releases/">${t('allReleases', 'All releases')}</a> · <a href="/docs/installation/migration/">${t('migrationGuide', 'Migration guide')}</a></p>`;
  return { route: route(tag), title: locale === 'fr' ? `Version Vix ${tag.slice(1)}` : `Vix ${tag.slice(1)} release`,
    description: `Vix ${tag.slice(1)}. ${kind(release, locale)} ${t('publishedOn', 'published')} ${longDate(release.published_at, locale)}. ${summary}`,
    html, text: `Vix ${tag.slice(1)} ${longDate(release.published_at, locale)} ${summary} ` +
      [...(detail?.sections || []).flatMap(entry => [entry.title, ...(entry.paragraphs || []), ...(entry.items || [])]),
        ...(detail?.changes || []).flatMap(entry => [entry.title, ...entry.paragraphs])].join(' ').slice(0, 18000) };
}

function localizedDetails(details, translations) {
  if (Object.keys(details).sort().join() !== Object.keys(translations).sort().join())
    throw new Error('French release details do not cover the published detailed releases');
  const nonempty = value => typeof value === 'string' && value.trim();
  return Object.fromEntries(Object.entries(details).map(([tag, original]) => {
    const translated = translations[tag];
    if (!nonempty(translated.summary) || translated.sections?.length !== original.sections.length ||
        translated.qualification?.length !== original.qualification.length ||
        (translated.changes?.length || 0) !== (original.changes?.length || 0))
      throw new Error(`Incomplete French release details: ${tag}`);
    const sections = original.sections.map((entry, index) => {
      const fr = translated.sections[index];
      if (!nonempty(fr.title) || fr.paragraphs?.length !== (entry.paragraphs?.length || 0) ||
          (fr.items?.length || 0) !== (entry.items?.length || 0) ||
          [...(fr.paragraphs || []), ...(fr.items || [])].some(value => !nonempty(value)))
        throw new Error(`Incomplete French release section: ${tag} ${index}`);
      return { ...entry, ...fr };
    });
    const changes = (original.changes || []).map((entry, index) => {
      const fr = translated.changes[index];
      if (!nonempty(fr.title) || !nonempty(fr.component) || fr.paragraphs?.length !== entry.paragraphs.length ||
          fr.links?.length !== entry.links.length ||
          [...fr.paragraphs, ...fr.links].some(value => !nonempty(value)))
        throw new Error(`Incomplete French release change: ${tag} ${index}`);
      return { ...entry, title: fr.title, component: fr.component, paragraphs: fr.paragraphs,
        links: entry.links.map((link, linkIndex) => ({ ...link, label: fr.links[linkIndex] })) };
    });
    const qualification = original.qualification.map((entry, index) => {
      const fr = translated.qualification[index];
      if (!nonempty(fr.area) || !nonempty(fr.scope))
        throw new Error(`Incomplete French release qualification: ${tag} ${index}`);
      return { ...entry, area: fr.area, scope: fr.scope };
    });
    return [tag, { ...original, summary: translated.summary, sections, changes, qualification }];
  }));
}

export async function renderReleasePages(root, catalog, locale = 'en') {
  const { releases, notes, verifiedCurrent } = catalog;
  const statuses = await loadStatuses(root);
  const englishDetails = JSON.parse(await readFile(join(root, 'content/release-details.json'), 'utf8'));
  validateDetails(englishDetails, releases, statuses);
  const details = locale === 'fr' ? localizedDetails(englishDetails,
    JSON.parse(await readFile(join(root, 'src/i18n/release-details-fr.json'), 'utf8'))) : englishDetails;
  const latest = releases.find(item => !item.prerelease);
  if (!latest) throw new Error('Release history needs a published stable release');
  const pages = [history(releases, details, locale), ...releases.map(release =>
    releasePage(release, latest, details[release.tag], notes[release.tag], verifiedCurrent.get(release.tag), statuses, locale))];
  if (new Set(pages.map(page => page.route)).size !== pages.length) throw new Error('Duplicate release route');
  return pages;
}
