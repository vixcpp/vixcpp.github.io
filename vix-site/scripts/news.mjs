import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const validDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) &&
  new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

export async function loadNews(root, catalog, pages) {
  const data = JSON.parse(await readFile(join(root, 'content/news-publications.json'), 'utf8'));
  return validateNews(data, catalog, pages);
}

export function validateNews(data, catalog, pages) {
  if (data.version !== 1 || !Array.isArray(data.publications))
    throw new Error('Invalid News publication manifest');
  const routes = new Set();
  const published = new Map(catalog.releases.map((release) => [release.tag, release]));
  for (const item of data.publications) {
    if (!item || Object.keys(item).sort().join() !== 'category,published,release,route,summary' ||
        !/^\/news\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/.test(item.route) ||
        item.route === '/news/' || routes.has(item.route) || !validDate(item.published) ||
        !['Release', 'Project'].includes(item.category) ||
        typeof item.summary !== 'string' || !item.summary.trim() || item.summary.length > 240 ||
        !pages.some((page) => page.route === item.route))
      throw new Error(`Invalid News publication: ${item?.route}`);
    if (item.release !== null) {
      const release = published.get(item.release);
      if (!release || release.prerelease || release.published_at.slice(0, 10) !== item.published ||
          item.category !== 'Release')
        throw new Error(`News release identity does not match signed catalog: ${item.route}`);
    }
    routes.add(item.route);
  }
  return data.publications.sort((a, b) => b.published.localeCompare(a.published) || a.route.localeCompare(b.route));
}

export function renderNewsIndex(publications, pages) {
  return `<div class="news-list">${publications.map((item) => {
    const page = pages.find((entry) => entry.route === item.route);
    return `<article class="news-entry"><p class="publication-meta"><span>${escape(item.category)}</span><span><time datetime="${item.published}">${new Date(`${item.published}T00:00:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' })}</time></span></p><h2><a href="${item.route}">${escape(page.title)}</a></h2><p>${escape(item.summary)}</p>${item.release ? `<p><a href="/releases/${escape(item.release)}/">Technical release details</a></p>` : ''}</article>`;
  }).join('')}</div>`;
}
