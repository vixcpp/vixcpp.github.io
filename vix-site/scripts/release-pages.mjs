import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadStatuses } from './status-system.mjs';
import { renderHostPicker, hostIdentity } from './download-ui.mjs';
import { highestStable, compareReleaseTags } from './release-versions.mjs';
import { renderReleaseInline, releaseInlineTokens } from './release-inline.mjs';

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
  const arch = match[2] === 'macos' ? match[1] === 'aarch64' ? 'Apple Silicon' : 'Intel' :
    { aarch64: 'ARM64', x86_64: 'x86-64' }[match[1]];
  return [match[3] ? `${os} ${match[3].toUpperCase()}` : os, arch];
};
const kind = (release, locale = 'en') => {
  const match = /^v(\d+)\.(\d+)\.(\d+)(?:-.+)?$/.exec(release.tag);
  if (release.prerelease || release.tag.includes('-')) return phrase(locale, 'prerelease', 'Pre-release');
  if (Number(match[3])) return phrase(locale, 'patchRelease', 'Patch');
  if (Number(match[2])) return phrase(locale, 'minorType', 'Minor');
  return phrase(locale, 'majorType', 'Major');
};
const section = (heading, body, id = null) => `<section${id ? ` id="${escape(id)}"` : ''}><h2>${escape(heading)}</h2>${body}</section>`;
const table = (headers, rows, label, locale = 'en') => `<p class="release-scroll-hint">${phrase(locale, 'scrollHint', 'Scroll horizontally to see every column.')}</p><div class="release-table-wrap" role="region" aria-label="${escape(label)}" tabindex="0"><table class="release-table"><thead><tr>${headers.map(name => `<th scope="col">${escape(name)}</th>`).join('')}</tr></thead><tbody>${rows.map(cells => `<tr>${cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const sectionKinds = new Set(['highlights', 'new-features', 'improvements', 'bug-fixes', 'breaking-changes', 'deprecations', 'distribution', 'compatibility', 'known-issues']);
const sectionOrder = ['highlights', 'new-features', 'improvements', 'bug-fixes', 'breaking-changes', 'deprecations', 'distribution', 'compatibility', 'known-issues'];
const inlineList = values => values.map(value => `<li>${renderReleaseInline(value)}</li>`).join('');

function validateDetails(details, releases, statuses) {
  if (!details || typeof details !== 'object' || Array.isArray(details)) throw new Error('Invalid release details');
  const tags = new Set(releases.map(item => item.tag));
  for (const [tag, item] of Object.entries(details)) {
    if (!tags.has(tag) || !item || typeof item !== 'object' || Array.isArray(item) ||
        !['source_commit', 'cli_commit', 'engine_commit'].every(key =>
          item[key] === undefined || /^[0-9a-f]{40}$/.test(item[key])) ||
        typeof item.summary !== 'string' || !item.summary.trim() ||
        !Array.isArray(item.sections) ||
        !(item.sections.length || item.changes?.length) ||
        item.sections.some(entry => !sectionKinds.has(entry.kind) || typeof entry.title !== 'string' || !entry.title.trim() ||
          !(entry.items?.length || entry.paragraphs?.length) ||
          (entry.items && (!Array.isArray(entry.items) || entry.items.some(text => typeof text !== 'string' || !text.trim()))) ||
          (entry.paragraphs && (!Array.isArray(entry.paragraphs) || entry.paragraphs.some(text => typeof text !== 'string' || !text.trim())))) ||
        (item.changes && (!Array.isArray(item.changes) || item.changes.some(change =>
          !/^[a-z]+(?:-[a-z]+)*$/.test(change.id) ||
          !sectionKinds.has(change.category) || typeof change.title !== 'string' || !change.title.trim() ||
          typeof change.component !== 'string' || !change.component.trim() ||
          !Array.isArray(change.paragraphs) || !change.paragraphs.length ||
          change.paragraphs.some(text => typeof text !== 'string' || !text.trim())))) ||
        (item.qualification && (!Array.isArray(item.qualification) || item.qualification.some(row =>
          !['area', 'status', 'scope'].every(key => typeof row[key] === 'string' && row[key].trim()) ||
          statuses.get(row.status)?.category !== 'qualification'))))
      throw new Error(`Invalid authored release details: ${tag}`);
    for (const text of [item.summary, ...item.sections.flatMap(entry => [...(entry.paragraphs || []), ...(entry.items || [])]),
      ...(item.changes || []).flatMap(change => change.paragraphs)]) releaseInlineTokens(text);
    const changeIds = (item.changes || []).map(change => change.id);
    if (new Set(changeIds).size !== changeIds.length)
      throw new Error(`Duplicate release change anchor: ${tag}`);
    const authoredKinds = [...item.sections.map(entry => entry.kind), ...(item.changes || []).map(change => change.category)];
    if (item.sections.some(entry => authoredKinds.filter(kind => kind === entry.kind).length > 1))
      throw new Error(`Duplicate release section category: ${tag}`);
  }
}

function detailSections(detail) {
  return detail.sections.map(entry => section(entry.title,
    (entry.paragraphs || []).map(text => `<p>${renderReleaseInline(text)}</p>`).join('') +
    (entry.items?.length ? `<ul>${inlineList(entry.items)}</ul>` : ''))).join('');
}
function changeSections(detail, locale = 'en') {
  if (!detail.changes?.length) return '';
  const categories = [...new Set(detail.changes.map(change => change.category))];
  return categories.map(category => {
    const changes = detail.changes.filter(change => change.category === category);
    const components = [...new Set(changes.map(change => change.component))];
    const body = components.map(component =>
      `<div class="release-change-group"><h3>${escape(component)}</h3><ul>${changes.filter(change => change.component === component).map(change =>
        `<li id="${escape(change.id)}"><strong>${escape(change.title)}.</strong> ${change.paragraphs.map(renderReleaseInline).join(' ')}</li>`).join('')}</ul></div>`).join('');
    return section(phrase(locale, category, category.replaceAll('-', ' ').replace(/^./, letter => letter.toUpperCase())), body);
  }).join('');
}
export function authoredSections(detail, locale = 'en') {
  const blocks = detail.sections.map(entry => ({ kind: entry.kind, order: 0, html: detailSections({ sections: [entry] }) }));
  for (const category of new Set((detail.changes || []).map(change => change.category)))
    blocks.push({ kind: category, order: 1, html: changeSections({ changes: detail.changes.filter(change => change.category === category) }, locale) });
  return blocks.sort((a, b) => sectionOrder.indexOf(a.kind) - sectionOrder.indexOf(b.kind) || a.order - b.order)
    .map(block => block.html).join('');
}

const generationRoute = major => `/releases/${major}/`;
const plural = (count, locale) => `${count} ${count === 1 ? phrase(locale, 'releaseSingular', 'release') : phrase(locale, 'releases', 'releases')}`;
const releaseColumns = locale => [
  phrase(locale, 'version', 'Version'), phrase(locale, 'releaseDate', 'Release date'),
  phrase(locale, 'releaseType', 'Release type'), phrase(locale, 'releaseNotes', 'Release notes'),
];
const releaseRows = (items, locale, searchable = false) => items.map(item => [
  `<a ${searchable ? `data-release-version="${escape(item.tag)}" ` : ''}href="${route(item.tag)}">Vix ${escape(item.tag.slice(1))}</a>`,
  `<time datetime="${shortDate(item.published_at)}">${longDate(item.published_at, locale)}</time>`,
  escape(kind(item, locale)),
  link(route(item.tag), phrase(locale, 'releaseNotes', 'Release notes')),
]);

function groupByMajor(releases) {
  const generations = new Map();
  for (const release of releases) {
    const [, major, minor] = /^v(\d+)\.(\d+)\./.exec(release.tag);
    if (!generations.has(major)) generations.set(major, new Map());
    const series = generations.get(major);
    if (!series.has(minor)) series.set(minor, []);
    series.get(minor).push(release);
  }
  return generations;
}

function history(releases, details, locale = 'en') {
  const stable = highestStable(releases);
  const generations = groupByMajor(releases);
  const recent = releases.slice(0, 8);
  const t = (key, english) => phrase(locale, key, english);
  let html = `<h1>${t('historyTitle', 'Release history')}</h1><p>${t('historyShortIntro', 'Browse Vix publications and their release notes by version.')}</p>` +
    `<p class="release-actions">${link('/downloads/', t('downloads', 'Downloads'))}${link('/releases/schedule/', t('releaseSchedule', 'Release schedule'))}${link('/docs/project/maintenance/', t('maintenancePolicy', 'Maintenance policy'))}</p>`;
  html += `<section class="release-latest"><p class="release-eyebrow">${t('latestStable', 'Latest stable release')}</p><h2>Vix ${escape(stable.tag.slice(1))}</h2>` +
    `<p class="release-meta"><time datetime="${shortDate(stable.published_at)}">${longDate(stable.published_at, locale)}</time></p>` +
    (details[stable.tag] ? `<p>${renderReleaseInline(details[stable.tag].summary)}</p>` : '') +
    `<p class="release-actions">${link(`${route(stable.tag)}#host-distributions`, t('downloads', 'Downloads'))}${link(route(stable.tag), t('releaseNotes', 'Release notes'))}</p></section>`;
  html += section(t('recentReleases', 'Recent releases'), table(releaseColumns(locale),
    releaseRows(recent, locale), t('recentReleases', 'Recent releases'), locale) +
    `<p>${link(generationRoute(/^v(\d+)/.exec(stable.tag)[1]),
      locale === 'fr' ? `Historique de Vix ${/^v(\d+)/.exec(stable.tag)[1]}` :
        `Vix ${/^v(\d+)/.exec(stable.tag)[1]} release history`)}</p>`);
  const rows = [...generations].map(([major, series]) => [
    link(generationRoute(major), `Vix ${major}`),
    escape(plural([...series.values()].reduce((sum, items) => sum + items.length, 0), locale)),
    link(generationRoute(major), t('browseGeneration', 'Browse releases')),
  ]);
  html += section(t('generations', 'Generations'), table(
    [t('generation', 'Generation'), t('publishedVersions', 'Published versions'), t('archive', 'Archive')],
    rows, t('generations', 'Generations'), locale) +
    `<p>${t('historicalAvailability', 'Older releases remain available as historical publications. Availability does not imply maintenance.')}` +
    ` ${link('/docs/installation/migration/v2-to-v3/', t('migrationGuide', 'Migration guide'))}.</p>`);
  return { route: '/releases/', title: t('historyTitle', 'Release history'),
    description: t('historyDescription', 'Official Vix release dates, versions, notes, and published files.'), html,
    text: `${t('historyTitle', 'Release history')}. ${stable.tag}. ` + recent.map(item => `${item.tag} ${shortDate(item.published_at)}`).join(' ') };
}

function generationPage(major, series, releases, locale = 'en') {
  const t = (key, english) => phrase(locale, key, english);
  const count = [...series.values()].reduce((sum, items) => sum + items.length, 0);
  const stable = highestStable(releases);
  const currentMajor = /^v(\d+)/.exec(stable.tag)[1];
  const currentSeries = stable.tag.match(/^v(\d+\.\d+)\./)[1];
  const current = major === currentMajor;
  const title = locale === 'fr' ? `Historique de Vix ${major}` : `Vix ${major} release history`;
  let html = `<nav class="release-breadcrumb" aria-label="${t('releaseNavigation', 'Release navigation')}">${link('/releases/', t('historyTitle', 'Release history'))} / Vix ${major}</nav>` +
    `<h1>${title}</h1><p>${plural(count, locale)} · ${series.size} ${series.size === 1 ? t('minorSeriesSingular', 'minor series') : t('minorSeriesPlural', 'minor series')}.</p>` +
    `<p>${current ? t('currentGenerationStatus', 'The maintained minor series is') + ` Vix ${currentSeries}.` :
      t('historicalGenerationStatus', 'This generation is historical. Only the current stable minor series is maintained.')}` +
    ` ${link('/docs/project/maintenance/', t('maintenancePolicy', 'Maintenance policy'))}.</p>` +
    (current ? '' : `<p>${link('/downloads/archive/', t('browseArchive', 'Artifact archive'))} · ${link('/docs/installation/migration/v2-to-v3/', t('migrationGuide', 'Migration guide'))}</p>`);
  if (count > 30) html += `<div data-release-filter></div><noscript><p>${t('browserFind', 'Use your browser’s Find command to locate a version number.')}</p></noscript>`;
  html += `<nav class="release-minor-nav" aria-label="${t('minorSeriesNav', 'Minor series')}">` +
    [...series.keys()].map(minor => link(`#series-${major}-${minor}`, `${major}.${minor}`)).join(' · ') + '</nav>';
  for (const [minor, items] of series)
    html += section(`Vix ${major}.${minor}`, table(releaseColumns(locale),
      releaseRows(items, locale, count > 30), `Vix ${major}.${minor}`, locale),
    `series-${major}-${minor}`);
  return { route: generationRoute(major), title, description: `${title}. ${plural(count, locale)}.`, html,
    text: `${title}. ` + [...series.values()].flat().map(item => `${item.tag} ${shortDate(item.published_at)}`).join(' ') };
}

function releasePage(release, latest, detail, notes, verifiedRows, statuses, locale = 'en', releases = []) {
  const t = (key, english) => phrase(locale, key, english);
  const tag = release.tag;
  const current = !!verifiedRows;
  const sequence = current ? Number(release.manifest_text.match(/^sequence = (\d+)$/m)?.[1]) : null;
  if (current && !Number.isSafeInteger(sequence)) throw new Error(`Verified release has no sequence: ${tag}`);
  const latestLabel = release === latest ? ` · ${t('latestStable', 'Latest stable release')}` : '';
  const summary = detail?.summary || (release.notes ? t('githubNotes', 'Official release notes are available on GitHub.') : t('metadataOnlySummary', 'Only publication metadata is available for this version.'));
  let html = `<nav class="release-breadcrumb" aria-label="${t('releaseNavigation', 'Release navigation')}"><a href="/releases/">${t('releaseHistory', 'Release history')}</a> / Vix ${escape(tag.slice(1))}</nav>` +
    `<header class="release-heading"><h1>Vix ${escape(tag.slice(1))}</h1>` +
    `<p class="release-meta"><time datetime="${shortDate(release.published_at)}">${longDate(release.published_at, locale)}</time> · ${escape(kind(release, locale))}${latestLabel}</p>` +
    `<p class="release-intro">${renderReleaseInline(summary)}</p>` +
    (current ? renderHostPicker(verifiedRows.filter(row => row.kind === 'host'), tag, locale) :
      release.assets.length ? `<p><a class="host-picker-primary" href="#published-files">${t('downloadThisRelease', 'Download this release')}</a></p>` : '') +
    `<p class="release-actions">${link(release.url, t('githubRelease', 'GitHub release'))}</p></header>`;
  if (detail) {
    html += authoredSections(detail, locale);
  }
  let verificationHtml = '';
  if (current) {
    const order = ['linux:x86_64', 'linux:aarch64', 'macos:aarch64', 'macos:x86_64', 'windows:x86_64'];
    const hosts = verifiedRows.filter(row => row.kind === 'host').sort((left, right) => {
      const a = hostIdentity(left), b = hostIdentity(right);
      return order.indexOf(`${a.os}:${a.arch}`) - order.indexOf(`${b.os}:${b.arch}`);
    });
    const targets = verifiedRows.filter(row => row.kind === 'target-sdk');
    html += section(t('downloadsSection', 'Downloads'),
      table([t('platform', 'Platform'), t('architecture', 'Architecture'), t('format', 'Format'), t('size', 'Size'), t('download', 'Download')], hosts.map(row => {
        const identity = hostIdentity(row);
        const format = row.name.endsWith('.tar.gz') ? '.tar.gz' : row.name.endsWith('.zip') ? '.zip' : '';
        if (!format) throw new Error(`Unknown release archive format: ${row.name}`);
        const label = `${t('download', 'Download')} Vix ${tag.slice(1)} ${hostParts(row.target, locale).join(' ')}`;
        return [...hostParts(row.target, locale).map(escape),
          escape(format), size(row.size),
          `<a data-host-asset data-os="${escape(identity.os)}" data-arch="${escape(identity.arch)}" data-filename="${escape(row.name)}" href="${escape(row.url)}" aria-label="${escape(label)}" title="${escape(row.name)}">${t('download', 'Download')}</a>`];
      }), t('downloadsSection', 'Downloads'), locale) +
      (!targets.length && notes?.bundled_targets?.length ? `<p>${t('bundledSdkNotice', 'Complete host archives include target SDKs for Android and WASI; they are not host downloads. ')}</p>` : '') +
      (detail?.qualification?.some(row => row.status !== 'tested') ? `<p>${t('limitedScopeIntro', 'Qualification is limited for: ')}${escape(detail.qualification.filter(row => row.status !== 'tested').map(row => row.area).join(', '))}. ` +
        `<a href="/docs/platforms/">${t('readPlatformRequirements', 'Platform support and limits')}</a>.</p>` : ''), 'host-distributions');
    if (targets.length) html += section(t('targetSdkDownloads', 'Target SDK downloads'), table([t('target', 'Target'), t('archive', 'Archive'), t('size', 'Size')], targets.map(row =>
      [escape(row.target), link(row.url, row.name), size(row.size)]), t('targetSdkDownloads', 'Target SDK downloads'), locale));
    const manifest = release.assets.find(asset => asset.name === 'release-manifest.toml');
    const signature = release.assets.find(asset => asset.name === 'release-signature.toml');
    const sums = release.assets.find(asset => asset.name === 'SHA256SUMS');
    verificationHtml = section(t('verifyRelease', 'Verification'), `<p>${t('verificationIntro', 'Authenticate this release through its signed manifest. ')}` +
      `<a href="/docs/installation/verification/">${t('followVerification', 'Follow the verification guide')}</a>.</p>` +
      `<p class="release-actions">${link(manifest.url, t('signedManifest', 'Signed manifest'))}${link(signature.url, t('signature', 'Signature'))}${sums ? link(sums.url, t('checksums', 'SHA-256 checksums')) : ''}</p>` +
      (detail ? `<details class="release-technical"><summary>${t('technicalIdentity', 'Technical release identity')}</summary><dl class="release-identity">` +
        [[t('signedSequence', 'Signed release sequence'), String(sequence)],
          [t('sourceCommit', 'Source commit'), detail.source_commit],
          [t('cliRevision', 'CLI revision'), detail.cli_commit],
          [t('engineRevision', 'Engine revision'), detail.engine_commit]]
          .filter(([, value]) => value !== undefined)
          .map(([label, value]) => `<div><dt>${escape(label)}</dt><dd><code>${escape(value)}</code></dd></div>`).join('') +
        `</dl></details>` : ''));
  } else {
    const assets = release.assets.filter(asset => !/\.(?:minisig|sha256)$/.test(asset.name));
    if (assets.length) html += section(t('publishedFiles', 'Published files'), `<p>${t('publishedFilesIntro', 'These are the files currently listed on the official GitHub release. Check that release’s signing information before using historical binaries.')}</p>` +
      table([t('file', 'File'), t('size', 'Size'), t('verificationFiles', 'Verification files')], assets.map(asset => {
        const sig = release.assets.find(item => item.name === `${asset.name}.minisig`);
        const sum = release.assets.find(item => item.name === `${asset.name}.sha256`);
        return [link(asset.url, asset.name), size(asset.size), [sig ? link(sig.url, t('minisignSignature', 'Minisign signature')) : '', sum ? link(sum.url, t('sha256File', 'SHA-256 file')) : ''].filter(Boolean).join(' · ') || t('notListed', 'Not listed')];
      }), t('publishedFiles', 'Published files'), locale), 'published-files');
    else html += section(t('publishedFiles', 'Published files'), `<p>${t('noFiles', 'No downloadable files are listed in the current GitHub release record.')}</p>`, 'published-files');
    if (release.assets.some(asset => asset.name.endsWith('.minisig'))) html += `<p>${t('minisignNotice1', 'Minisign signatures are listed with applicable files. ')}` +
      `${t('minisignNotice2', 'Use the signing key and instructions for this release; the current Vix 3 Ed25519 authority does not verify these files.')}</p>`;
  }
  const sourceLinks = [release.source_tarball_url ? link(release.source_tarball_url, t('githubTarball', 'GitHub source (.tar.gz)')) : '',
    release.source_zipball_url ? link(release.source_zipball_url, t('githubZipball', 'GitHub source (.zip)')) : ''].filter(Boolean);
  if (sourceLinks.length) html += section(t('sourceArchives', 'Source code'), `<p class="release-actions">${sourceLinks.join('')}</p>` +
    `<p>${t('sourceArchiveNotice', 'GitHub generates these archives from the tag. They are separate from Vix-signed binary distributions.')}</p>`);
  html += verificationHtml;
  const at = releases.indexOf(release);
  const older = releases[at + 1];
  const newer = at > 0 ? releases[at - 1] : null;
  html += `<nav class="release-end" aria-label="${t('releaseNavigation', 'Release navigation')}">` +
    (older ? `${link(route(older.tag), `${t('previousReleaseLink', 'Previous release')}: ${older.tag}`)} · ` : '') +
    `<a href="/releases/">${t('allReleases', 'All releases')}</a>` +
    (newer ? ` · ${link(route(newer.tag), `${t('nextReleaseLink', 'Next release')}: ${newer.tag}`)}` : '') + '</nav>';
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
  const sameTechnicalTokens = (english, translated) =>
    JSON.stringify(releaseInlineTokens(english)) === JSON.stringify(releaseInlineTokens(translated));
  return Object.fromEntries(Object.entries(details).map(([tag, original]) => {
    const translated = translations[tag];
    if (!nonempty(translated.summary) || !sameTechnicalTokens(original.summary, translated.summary) ||
        translated.sections?.length !== original.sections.length ||
        (translated.qualification?.length || 0) !== (original.qualification?.length || 0) ||
        (translated.changes?.length || 0) !== (original.changes?.length || 0))
      throw new Error(`Incomplete French release details: ${tag}`);
    const sections = original.sections.map((entry, index) => {
      const fr = translated.sections[index];
      if (fr.kind !== entry.kind || !nonempty(fr.title) || (fr.paragraphs?.length || 0) !== (entry.paragraphs?.length || 0) ||
          (fr.items?.length || 0) !== (entry.items?.length || 0) ||
          [...(fr.paragraphs || []), ...(fr.items || [])].some(value => !nonempty(value)) ||
          [...(entry.paragraphs || []), ...(entry.items || [])].some((value, at) =>
            !sameTechnicalTokens(value, [...(fr.paragraphs || []), ...(fr.items || [])][at])))
        throw new Error(`Incomplete French release section: ${tag} ${index}`);
      return { ...entry, ...fr };
    });
    const changes = (original.changes || []).map((entry, index) => {
      const fr = translated.changes[index];
      if (fr.id !== entry.id || fr.category !== entry.category || !nonempty(fr.title) || !nonempty(fr.component) ||
          fr.paragraphs?.length !== entry.paragraphs.length ||
          fr.paragraphs.some((value, at) => !nonempty(value) || !sameTechnicalTokens(entry.paragraphs[at], value)))
        throw new Error(`Incomplete French release change: ${tag} ${index}`);
      return { ...entry, title: fr.title, component: fr.component, paragraphs: fr.paragraphs };
    });
    const qualification = (original.qualification || []).map((entry, index) => {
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
  const ordered = [...releases].sort((a, b) => compareReleaseTags(b.tag, a.tag));
  const statuses = await loadStatuses(root);
  const englishDetails = JSON.parse(await readFile(join(root, 'content/release-details.json'), 'utf8'));
  validateDetails(englishDetails, releases, statuses);
  const details = locale === 'fr' ? localizedDetails(englishDetails,
    JSON.parse(await readFile(join(root, 'src/i18n/release-details-fr.json'), 'utf8'))) : englishDetails;
  const latest = highestStable(ordered);
  if (!latest) throw new Error('Release history needs a published stable release');
  const generations = groupByMajor(ordered);
  const pages = [history(ordered, details, locale), ...[...generations].map(([major, series]) =>
    generationPage(major, series, ordered, locale)), ...ordered.map(release =>
    releasePage(release, latest, details[release.tag], notes[release.tag], verifiedCurrent.get(release.tag), statuses, locale, ordered))];
  if (new Set(pages.map(page => page.route)).size !== pages.length) throw new Error('Duplicate release route');
  return pages;
}
