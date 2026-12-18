import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { loadNews, validateNews } from './news.mjs';

const root = resolve(import.meta.dirname, '..');
const out = join(root, 'dist');
const read = (path) => readFile(join(out, path), 'utf8');
const releases = JSON.parse(await readFile(join(root, 'content/releases.json'), 'utf8'));
const sourcePages = (await readFile(join(root, 'content/news-publications.json'), 'utf8'));
const manifest = JSON.parse(sourcePages);
const pages = manifest.publications.map((item) => ({ route: item.route }));
const news = await loadNews(root, { releases: releases.releases }, pages);
const fixture = () => structuredClone(manifest);
for (const change of [
  (data) => { data.publications[0].route = '/news/../unsafe/'; },
  (data) => { data.publications[0].published = '2026-02-30'; },
  (data) => { data.publications[0].release = 'v9.9.9'; },
  (data) => { data.publications.push(structuredClone(data.publications[0])); },
]) {
  const data = fixture();
  change(data);
  assert.throws(() => validateNews(data, { releases: releases.releases }, pages));
}
assert.ok(news.length, 'News must have at least one verified publication');
const index = await read('news/index.html');
const feed = await read('news/feed.xml');
const search = JSON.parse(await read('search-index.json'));
const sitemap = await read('sitemap.xml');
assert.match(index, /Subscribe to the News RSS feed/);
assert.match(feed, /<rss version="2\.0" xmlns:dc=/);
for (const item of news) {
  const html = await read(join(item.route.slice(1), 'index.html'));
  assert.ok(index.includes(`href="${item.route}"`));
  assert.ok(feed.includes(`<guid isPermaLink="true">https://vixcpp.com${item.route}</guid>`));
  assert.ok(feed.includes(`<dc:date>${item.published}</dc:date>`));
  assert.ok(search.some((entry) => entry.route === item.route));
  assert.ok(sitemap.includes(`<loc>https://vixcpp.com${item.route}</loc><lastmod>${item.published}</lastmod>`));
  assert.ok(html.includes(`<meta property="article:published_time" content="${item.published}">`));
  assert.ok(html.includes(`"@type":"NewsArticle"`));
  assert.ok(html.includes('discussion-invite'));
  if (item.release) {
    assert.ok(html.includes(`href="/releases/${item.release}/"`));
    assert.ok(releases.releases.some((release) => release.tag === item.release && !release.prerelease));
  }
}
assert.equal((feed.match(/<item>/g) || []).length, news.length);
assert.ok(index.includes('href="/news/vix-3-0-2/"'));
assert.ok(feed.includes('https://vixcpp.com/news/vix-3-0-2/'));
const releaseNews = await read('news/vix-3-0-2/index.html');
assert.ok(releaseNews.includes('href="/releases/v3.0.2/"'));
assert.ok(releaseNews.includes('href="/downloads/"'));
const engineering = await read('engineering/index.html');
assert.ok(engineering.includes('engineering-landing'));
assert.ok(engineering.includes('engineering-publication-list'));
assert.ok(engineering.includes('publication-meta'));
const css = await read('assets/site.css');
assert.match(css, /\.engineering-landing \.prose \{ width: 100%;/);
assert.match(css, /\.engineering-publication-list \{ display: grid;/);
const rule = (selector) => {
  const start = css.indexOf(`${selector} {`);
  return start < 0 ? null : css.slice(start, css.indexOf('}', start) + 1);
};
const articleLayout = rule('.engineering .prose');
assert.ok(articleLayout, 'Engineering articles need a shared prose layout');
assert.match(articleLayout, /width:\s*100%/);
assert.match(articleLayout, /margin-inline:\s*0/);
assert.doesNotMatch(articleLayout, /margin-inline:\s*auto/);
assert.match(rule('.engineering .prose > :is(p, ul, ol, dl, blockquote, h2, h3)'), /max-width:\s*var\(--editorial-copy-width\)/);
assert.match(rule('.engineering .prose > :is(.code-panel, .technical-table-scroll, table)'), /max-width:\s*min\(100%,\s*var\(--editorial-wide-width\)\)/);
assert.match(rule('.discussion-invite'), /max-width:\s*var\(--editorial-copy-width\)/);
for (const route of ['engineering/research/print', 'engineering/decisions/distribution',
  'engineering/evolution/vep-process', 'engineering/evolution/proposals',
  'engineering/qualification/tls-http', 'engineering/reports/vix-3-0-0-qualification']) {
  const html = await read(`${route}/index.html`);
  assert.match(html, /<main[^>]*class="[^"]*engineering[^"]*"><article class="prose">/,
    `${route} must use the shared Engineering article layout`);
  assert.match(html, /class="publication-meta"/, `${route} must keep publication metadata`);
}
const community = await read('community/index.html');
const guidelines = await read('community/guidelines/index.html');
for (const category of ['general', 'q-a', 'ideas', 'announcements', 'show-and-tell'])
  assert.ok(community.includes(`https://github.com/vixcpp/vix/discussions/categories/${category}`));
assert.ok(guidelines.includes('https://github.com/vixcpp/vix/blob/main/SECURITY.md'));
assert.ok(await stat(join(out, 'community/guidelines/index.html')));
assert.doesNotMatch(community + guidelines + engineering, /giscus\.app|data-repo-id=|data-category-id=/);
console.log(`News and Community: ${news.length} dated News article, RSS, search, sitemap, discussion fallback and Engineering layout verified`);
