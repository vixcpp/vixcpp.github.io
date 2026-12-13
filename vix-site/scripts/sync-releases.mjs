import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const repository = 'vixcpp/vix';
const output = resolve(import.meta.dirname, '../content/releases.json');
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const headers = {
  Accept: 'application/vnd.github+json',
  'User-Agent': 'vix-download-catalog',
  'X-GitHub-Api-Version': '2022-11-28',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

async function github(path) {
  const response = await fetch(`https://api.github.com/repos/${repository}/${path}`, { headers });
  if (!response.ok) throw new Error(`GitHub release metadata request failed (${response.status}): ${path}`);
  return response.json();
}

const releases = [];
for (let page = 1; ; page++) {
  const batch = await github(`releases?per_page=100&page=${page}`);
  if (!Array.isArray(batch)) throw new Error('GitHub did not return a release list');
  for (const release of batch) {
    if (release.draft) continue;
    if (!/^v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(release.tag_name)) continue;
    releases.push({
      tag: release.tag_name,
      published_at: release.published_at,
      url: release.html_url,
      prerelease: release.prerelease,
      assets: release.assets.map(asset => ({
        name: asset.name,
        size: asset.size,
        url: asset.browser_download_url,
      })),
    });
  }
  if (batch.length < 100) break;
}
releases.sort((a, b) => b.published_at.localeCompare(a.published_at));
const latest = releases.find(release => !release.prerelease);
const latestLinks = { release_notes: null, documentation: null };
if (latest) {
  for (const [field, path] of [['release_notes', 'CHANGELOG.md'], ['documentation', 'docs']]) {
    try {
      await github(`contents/${path}?ref=${encodeURIComponent(latest.tag)}`);
      latestLinks[field] = `https://github.com/${repository}/${path === 'docs' ? 'tree' : 'blob'}/${latest.tag}/${path}`;
    } catch (error) {
      if (!error.message.includes('(404)')) throw error;
    }
  }
}
await writeFile(output, `${JSON.stringify({ source: `https://api.github.com/repos/${repository}/releases`, synced_at: new Date().toISOString(), latest_links: latestLinks, releases }, null, 2)}\n`);
console.log(`Synchronized ${releases.length} published releases`);
