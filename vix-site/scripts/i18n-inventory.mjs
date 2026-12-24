import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { sourceFingerprint } from './i18n-fingerprint.mjs';

const root = resolve(import.meta.dirname, '..');
const standardMigration = JSON.parse(await readFile(join(root, 'content/standard-route-migration.json'), 'utf8'));
const domainMigration = JSON.parse(await readFile(join(root, 'content/domain-route-migration.json'), 'utf8'));
const legacyLearningRoutes = new Set([...standardMigration.routes, ...domainMigration.routes].map((entry) => entry.source));
const output = join(root, 'content/validation/i18n-pages.json');
const dist = join(root, 'dist');
const reviewedRoutes = new Set(process.argv.slice(2));

async function files(dir, suffix) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? files(path, suffix) : path.endsWith(suffix) ? [path] : [];
  }))).flat();
}

function routeFor(file, base, prefix) {
  const path = relative(base, file).replaceAll('\\', '/')
    .replace(/(?:\/)?index\.md$/, '').replace(/\.md$/, '');
  return `${prefix}${path ? `${path}/` : ''}`;
}

const sources = new Map();
for (const [base, prefix] of [
  [join(root, 'content/pages'), '/'],
  [join(root, 'src/content/docs'), '/docs/'],
]) {
  for (const file of await files(base, '.md')) {
    if (file.includes('/_drafts/')) continue;
    const route = prefix === '/docs/' && file.includes('/src/content/docs/learn/')
      ? routeFor(file, join(root, 'src/content/docs/learn'), '/learn/')
      : routeFor(file, base, prefix);
    if (sources.has(route)) throw new Error(`Duplicate source route: ${route}`);
    sources.set(route, relative(root, file).replaceAll('\\', '/'));
  }
}

let previous = { pages: [] };
try { previous = JSON.parse(await readFile(output, 'utf8')); } catch { /* initial inventory */ }
const previousByRoute = new Map(previous.pages.map((page) => [page.enUrl, page]));
const pages = [];
for (const file of (await files(dist, 'index.html')).sort()) {
  const location = relative(dist, file).replaceAll('\\', '/');
  const route = location === 'index.html' ? '/' : `/${location.replace(/\/index\.html$/, '')}/`;
  if (route.startsWith('/fr/')) continue;
  if (legacyLearningRoutes.has(route)) continue;
  const source = sources.get(route) || (route.startsWith('/releases/') ? 'content/releases.json' : /^\/docs\/statuses\/vix-3-[a-z]\d+\/$/.test(route) ? 'content/technical-status.json' : null);
  if (!source) throw new Error(`No source identified for ${route}`);
  const fingerprint = await sourceFingerprint(root, source, route);
  const old = previousByRoute.get(route);
  const translationFile = `src/translations/fr/${route.slice(1)}index.md`;
  const draftFile = `src/translations/fr/_drafts/${route.slice(1)}index.md`;
  let hasTranslation = false;
  let hasDraft = false;
  try { await readFile(join(root, translationFile)); hasTranslation = true; }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  try { await readFile(join(root, draftFile)); hasDraft = true; }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const generatedRelease = route.startsWith('/releases/') && route !== '/releases/schedule/';
  const generatedStatus = /^\/docs\/statuses\/vix-3-[a-z]\d+\/$/.test(route);
  if (generatedRelease || generatedStatus) {
    const generatedPath = join(dist, 'fr', route.slice(1), 'index.html');
    try { await readFile(generatedPath); hasTranslation = true; }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  if (hasTranslation && hasDraft) throw new Error(`French page and draft both exist: ${route}`);
  const stale = hasTranslation && old?.translatedFingerprint && old.translatedFingerprint !== fingerprint;
  const translationStatus = hasTranslation
    ? reviewedRoutes.has(route) ? 'reviewed'
      : ['reviewed', 'complete'].includes(old?.translationStatus) && old.translatedFingerprint === fingerprint
      ? old.translationStatus : stale
        ? 'outdated' : 'translated'
    : hasDraft ? 'in-progress' : 'missing';
  if (reviewedRoutes.has(route) && !hasTranslation)
    throw new Error(`Cannot mark an untranslated page reviewed: ${route}`);
  pages.push({
    id: route,
    enSource: source,
    enUrl: route,
    frSource: hasTranslation ? generatedRelease ? 'src/i18n/release-pages-fr.json' : generatedStatus ? 'src/i18n/technical-status-fr.json' : translationFile : null,
    frUrl: route === '/' ? '/fr/' : `/fr${route}`,
    type: route.startsWith('/docs/reference/') ? 'api-reference'
      : route.startsWith('/docs/diagnostics/') ? 'diagnostic'
      : route.startsWith('/docs/') ? 'documentation'
      : route.startsWith('/learn/') ? 'learn'
      : route.startsWith('/engineering/') ? 'engineering'
      : route.startsWith('/news/') ? 'news'
      : route.startsWith('/releases/v') ? 'generated-release'
      : 'website',
    sourceFingerprint: fingerprint,
    translatedFingerprint: reviewedRoutes.has(route) ? fingerprint : old?.translatedFingerprint || null,
    translationStatus,
    technicalReview: reviewedRoutes.has(route) ? 'reviewed' : ['reviewed', 'complete'].includes(translationStatus) ? old?.technicalReview || 'pending' : 'pending',
    linkValidation: stale ? 'pending' : old?.linkValidation || 'pending',
    metadataValidation: stale ? 'pending' : old?.metadataValidation || 'pending',
    finalVerification: stale ? 'pending' : old?.finalVerification || 'pending',
  });
}
if (pages.length !== (await files(dist, 'index.html')).filter((file) =>
  !relative(dist, file).startsWith('fr/') &&
  !legacyLearningRoutes.has(`/${relative(dist, file).replaceAll('\\', '/').replace(/\/index\.html$/, '')}/`)).length)
  throw new Error('Inventory omitted a published English page');
for (const route of reviewedRoutes)
  if (!pages.some((page) => page.enUrl === route)) throw new Error(`Unknown review route: ${route}`);
await writeFile(output, `${JSON.stringify({ version: 1, sourceRevision: process.env.VIX_SOURCE_REVISION || null, pages }, null, 2)}\n`);
console.log(`Inventoried ${pages.length} English pages`);
