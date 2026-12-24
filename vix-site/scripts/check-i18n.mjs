import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { sourceFingerprint } from './i18n-fingerprint.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFile(join(root, path), 'utf8');
const inventory = JSON.parse(await read('content/validation/i18n-pages.json'));
const learningChapters = (await Promise.all(['standard', 'domain'].map(async (kind) =>
  JSON.parse(await read(`content/${kind}-route-migration.json`)))))
  .flatMap((migration) => migration.routes);
const locales = JSON.parse(await read('src/i18n/locales.json'));
assert.deepEqual(locales, { default: 'en', locales: { en: { prefix: '' }, fr: { prefix: '/fr' } } });
const en = JSON.parse(await read('src/i18n/en.json'));
const fr = JSON.parse(await read('src/i18n/fr.json'));
assert.deepEqual(Object.keys(en.ui).sort(), Object.keys(fr.ui).sort(), 'Interface string keys differ');
assert.deepEqual(Object.keys(en.navigation).sort(), Object.keys(fr.navigation).sort(), 'Navigation string keys differ');
for (const [language, strings] of [['en', en], ['fr', fr]]) {
  assert.equal(strings.locale, language);
  for (const value of Object.values(strings.ui)) assert.ok(value.trim());
}
const sitemap = await read('dist/sitemap.xml');
const enSearch = JSON.parse(await read('dist/search-index.json'));
const frSearch = JSON.parse(await read('dist/fr/search-index.json'));
const searchRoutes = [new Set(enSearch.map((page) => page.route)), new Set(frSearch.map((page) => page.route))];
const seen = new Set();
const seenFrench = new Set();
const englishTitles = new Set();
const frenchTitles = new Set();
const translationFiles = new Set();
let publishedFrench = 0;
let missing = 0;
let outdated = 0;
for (const page of inventory.pages) {
  assert.ok(!seen.has(page.enUrl), `Duplicate English route: ${page.enUrl}`);
  seen.add(page.enUrl);
  const enPath = `dist/${page.enUrl.slice(1)}index.html`;
  const enHtml = await read(enPath);
  assert.match(enHtml, /<html lang="en"(?: class="docs-page")?>/);
  const englishTitle = enHtml.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(englishTitle && !englishTitles.has(englishTitle), `Missing or duplicate English title: ${page.enUrl}`);
  englishTitles.add(englishTitle);
  assert.ok(sitemap.includes(`<loc>https://vixcpp.com${page.enUrl}</loc>`), `English sitemap gap: ${page.enUrl}`);
  const currentFingerprint = await sourceFingerprint(root, page.enSource, page.enUrl);
  assert.equal(page.sourceFingerprint, currentFingerprint, `Out-of-date page inventory: ${page.enUrl}`);
  if (!page.frSource) {
    missing++;
    assert.ok(!enHtml.includes(`hreflang="fr" href="https://vixcpp.com${page.frUrl}"`), `Unpublished alternate: ${page.enUrl}`);
    continue;
  }
  assert.ok(!seenFrench.has(page.frUrl), `Duplicate French route: ${page.frUrl}`);
  seenFrench.add(page.frUrl);
  translationFiles.add(page.frSource);
  const source = await read(page.frSource);
  if (page.type === 'generated-release' || page.frSource === 'src/i18n/release-pages-fr.json' || page.frSource === 'src/i18n/technical-status-fr.json') {
    const translations = JSON.parse(source);
    assert.ok(Object.keys(translations).length > 0, 'French release strings missing');
  } else assert.ok(source.includes('# '), `French page has no title: ${page.frSource}`);
  assert.ok(!/\b(?:TODO|TRANSLATE|TBD|PLACEHOLDER)\b/i.test(source.replace(/\{#[a-z0-9_-]+\}/g, '')),
    `Translation placeholder: ${page.frSource}`);
  const frHtml = await read(`dist/${page.frUrl.slice(1)}index.html`);
  assert.match(frHtml, /<html lang="fr"(?: class="docs-page")?>/);
  const frenchTitle = frHtml.match(/<title>([^<]+)<\/title>/)?.[1];
  assert.ok(frenchTitle && !frenchTitles.has(frenchTitle), `Missing or duplicate French title: ${page.frUrl}`);
  frenchTitles.add(frenchTitle);
  assert.match(frHtml, /<h1\b[^>]*>/, `French heading missing: ${page.frUrl}`);
  assert.match(frHtml, /<title>[^<]+<\/title>/, `French title missing: ${page.frUrl}`);
  assert.match(frHtml, /<meta name="description" content="[^"]+">/, `French description missing: ${page.frUrl}`);
  assert.notEqual(frHtml.match(/<meta name="description" content="([^"]+)"/)?.[1],
    enHtml.match(/<meta name="description" content="([^"]+)"/)?.[1],
    `French description was not localized: ${page.frUrl}`);
  assert.ok(frHtml.includes(`<link rel="canonical" href="https://vixcpp.com${page.frUrl}">`), `French canonical mismatch: ${page.frUrl}`);
  for (const [url, html] of [[page.enUrl, enHtml], [page.frUrl, frHtml]]) {
    assert.ok(html.includes(`hreflang="en" href="https://vixcpp.com${page.enUrl}"`), `English alternate gap: ${url}`);
    assert.ok(html.includes(`hreflang="fr" href="https://vixcpp.com${page.frUrl}"`), `French alternate gap: ${url}`);
  }
  assert.ok(sitemap.includes(`<loc>https://vixcpp.com${page.frUrl}</loc>`), `French sitemap gap: ${page.frUrl}`);
  if (page.enUrl.startsWith('/docs/') || page.enUrl.startsWith('/learn/') ||
      page.enUrl.startsWith('/engineering/') || page.enUrl.startsWith('/news/')) {
    assert.ok(searchRoutes[1].has(page.frUrl), `French search gap: ${page.frUrl}`);
  }
  if (page.enSource.endsWith('.md')) {
    // Result and Error teaching diagrams have localized labels; executable and terminal fences remain identical.
    const code = (text) => [...text.matchAll(/^```[^\n]*\n[\s\S]*?^```\s*$/gm)]
      .map((match) => match[0]).filter((fence) =>
        !(page.enUrl.startsWith('/docs/standard/results/') || page.enUrl.startsWith('/docs/standard/errors/') || page.enUrl.startsWith('/docs/standard/completion/')) ||
        !fence.startsWith('```text\n'));
    const chapters = learningChapters.filter((entry) => entry.destination.startsWith(`${page.enUrl}#`));
    const englishSource = (await read(page.enSource)) + await Promise.all(chapters.map((entry) =>
      read(`src/content/docs/${entry.englishSource}`))).then((parts) => parts.join('\n'));
    const frenchSource = source + await Promise.all(chapters.map((entry) =>
      read(`src/translations/fr/docs/${entry.frenchSource}`))).then((parts) => parts.join('\n'));
    assert.ok(!/\b(?:TODO|TRANSLATE|TBD|PLACEHOLDER)\b/i.test(frenchSource.replace(/\{#[a-z0-9_-]+\}/g, '')),
      `Translation placeholder in chapter: ${page.frUrl}`);
    assert.deepEqual(code(frenchSource), code(englishSource), `Code fence changed in translation: ${page.frUrl}`);
  }
  const mainTextNodes = (html) => {
    const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] || '';
    return new Set(main.replace(/<pre\b[\s\S]*?<\/pre>/g, '').replace(/<code\b[\s\S]*?<\/code>/g, '')
      .split(/<[^>]*>/g).map(value => value.trim()).filter(Boolean));
  };
  const frenchText = mainTextNodes(frHtml);
  for (const value of mainTextNodes(enHtml)) {
    if (value.length >= 30 && /\b(?:the|and|with|from|could|should|available|published|for|after|before|where|when|not|into)\b/i.test(value) &&
        !/(?:&lt;|::|\boperator\b)/.test(value) && frenchText.has(value))
      throw new Error(`Untranslated English prose on ${page.frUrl}: ${value.slice(0, 90)}`);
  }
  if (page.frSource === 'src/i18n/release-pages-fr.json' || page.frSource === 'src/i18n/technical-status-fr.json') {
    const assets = [...enHtml.matchAll(/href="(https:\/\/github\.com\/vixcpp\/vix\/releases\/download\/[^\"]+)"/g)].map(match => match[1]);
    for (const asset of assets) assert.ok(frHtml.includes(`href="${asset}"`), `Release artifact changed in translation: ${page.frUrl}`);
    assert.ok(searchRoutes[1].has(page.frUrl), `French release search gap: ${page.frUrl}`);
    if (page.enUrl === '/releases/') assert.match(frHtml, /<h1>Historique des versions<\/h1>/);
  }
  if (page.translatedFingerprint && page.translatedFingerprint !== currentFingerprint) outdated++;
  publishedFrench++;
}
assert.equal(inventory.pages.length, seen.size);
for (const chapter of learningChapters)
  translationFiles.add(`src/translations/fr/docs/${chapter.frenchSource}`);
async function markdownFiles(dir) {
  const entries = await readdir(join(root, dir), { withFileTypes: true });
  return (await Promise.all(entries.map((entry) => {
    const path = `${dir}/${entry.name}`;
    return entry.isDirectory() ? markdownFiles(path) : path.endsWith('.md') ? [path] : [];
  }))).flat();
}
for (const file of await markdownFiles('src/translations/fr')) {
  if (!file.includes('/_drafts/'))
    assert.ok(translationFiles.has(file), `Orphaned French translation: ${file}`);
}
const sitemapRoutes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
assert.equal(sitemapRoutes.length, new Set(sitemapRoutes).size, 'Duplicate sitemap URL');
assert.ok(enSearch.every((page) => !page.route.startsWith('/fr/')));
assert.ok(frSearch.every((page) => page.route.startsWith('/fr/')));
const js = await read('dist/assets/site.js');
assert.equal((js.match(/G-1B67VYZMXF/g) || []).length, 1, 'Analytics identifier appears more than once in shared client');
assert.ok(!js.includes('gtag(\'config\'') || js.includes('productionHost'), 'Analytics lacks host guard');
for (const section of ['engineering', 'news']) {
  const englishFeed = await read(`dist/${section}/feed.xml`);
  const frenchFeed = await read(`dist/fr/${section}/feed.xml`);
  assert.ok(frenchFeed.includes('xml:lang="fr"'), `French ${section} feed has no language`);
  assert.equal((frenchFeed.match(/<item>/g) || []).length, (englishFeed.match(/<item>/g) || []).length,
    `French ${section} feed coverage differs from English`);
  assert.ok(frenchFeed.includes(`https://vixcpp.com/fr/${section}/`), `French ${section} feed URL missing`);
}
console.log(`Internationalization: ${inventory.pages.length} English, ${publishedFrench} French, ${missing} missing, ${outdated} outdated; published routes, alternates, search, sitemap, code fences and shared strings checked`);
if (process.argv.includes('--strict') && (missing || outdated || inventory.pages.some((page) =>
  page.translationStatus !== 'complete' || page.technicalReview !== 'reviewed' ||
  page.linkValidation !== 'passed' || page.metadataValidation !== 'passed' ||
  page.finalVerification !== 'verified')))
  throw new Error('French localization is not complete and reviewed');
