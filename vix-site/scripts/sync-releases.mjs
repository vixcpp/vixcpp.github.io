import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { verifyCurrentRelease } from './verify-current-release.mjs';

const repository = 'vixcpp/vix';
const output = resolve(import.meta.dirname, '../content/releases.json');
const trust = JSON.parse(await readFile(resolve(import.meta.dirname, '../content/release-trust.json'), 'utf8'));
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
      notes: release.body || null,
      source_tarball_url: release.tarball_url || null,
      source_zipball_url: release.zipball_url || null,
      assets: release.assets.map(asset => ({
        name: asset.name,
        size: asset.size,
        url: asset.browser_download_url,
        digest: asset.digest || null,
      })),
    });
  }
  if (batch.length < 100) break;
}
releases.sort((a, b) => b.published_at.localeCompare(a.published_at));
for (const release of releases) {
  if (release.prerelease || Number(release.tag.match(/^v(\d+)/)?.[1]) < 3) continue;
  const manifest = release.assets.find(asset => asset.name === 'release-manifest.toml');
  const signature = release.assets.find(asset => asset.name === 'release-signature.toml');
  if (!manifest || !signature) throw new Error(`Current release lacks signed metadata: ${release.tag}`);
  const readAsset = async asset => {
    if (asset.url !== `https://github.com/${repository}/releases/download/${release.tag}/${asset.name}`)
      throw new Error(`Unexpected release metadata URL: ${release.tag}/${asset.name}`);
    // Published assets are public. Never forward the API token to a download
    // redirect or another host.
    const response = await fetch(asset.url, { headers: { 'User-Agent': headers['User-Agent'] } });
    if (!response.ok) throw new Error(`Release metadata download failed (${response.status}): ${release.tag}/${asset.name}`);
    return response.text();
  };
  release.manifest_text = await readAsset(manifest);
  release.signature_text = await readAsset(signature);
  verifyCurrentRelease(release, trust);
}
const latest = releases.find(release => !release.prerelease && Number(release.tag.match(/^v(\d+)/)?.[1]) >= 3) ||
  releases.find(release => !release.prerelease);
const latestLinks = { release_notes: null, documentation: null };
if (latest) {
  for (const [field, path] of [['release_notes', 'CHANGELOG.md'], ['documentation', 'docs']]) {
    try {
      const content = await github(`contents/${path}?ref=${encodeURIComponent(latest.tag)}`);
      if (path !== 'docs' || Array.isArray(content) && content.some(entry => entry.name !== 'README.md'))
        latestLinks[field] = `https://github.com/${repository}/${path === 'docs' ? 'tree' : 'blob'}/${latest.tag}/${path}`;
    } catch (error) {
      if (!error.message.includes('(404)')) throw error;
    }
  }
}
const catalog = { source: `https://api.github.com/repos/${repository}/releases`, latest_links: latestLinks, releases };
let previous;
try { previous = JSON.parse(await readFile(output, 'utf8')); } catch { /* first sync */ }
if (previous && JSON.stringify({ source: previous.source, latest_links: previous.latest_links, releases: previous.releases }) === JSON.stringify(catalog)) {
  console.log(`Release catalog unchanged (${releases.length} published releases)`);
} else {
  await writeFile(output, `${JSON.stringify({ ...catalog, synced_at: new Date().toISOString() }, null, 2)}\n`);
  console.log(`Synchronized ${releases.length} published releases`);
}
