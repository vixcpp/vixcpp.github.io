import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const publishedRoots = [join(root, 'src/content/docs'), join(root, 'content/pages')];
const links = new Map();
const lineAnchors = [];

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === '_drafts') continue;
    const file = join(directory, entry.name);
    if (entry.isDirectory()) {
      await walk(file);
    } else if (entry.name.endsWith('.md')) {
      const body = await readFile(file, 'utf8');
      for (const match of body.matchAll(/https:\/\/github\.com\/vixcpp\/(vix|cli)\/blob\/([^/\s)]+)\/([^\s)]+)/g)) {
        let [, repository, revision, rawPath] = match;
        if (repository === 'vix' && revision === 'v2.9.0' && rawPath === 'README.md')
          revision = '4a858cce2e5cd5dbcbac90ebb83fa9cac9400cef';
        if (!/^[a-f0-9]{40}$/.test(revision)) {
          assert.ok(file.startsWith(join(root, 'content/pages')),
            `${file}: documentation source link needs a pinned revision`);
          continue;
        }
        const path = decodeURIComponent(rawPath.split(/[?#]/, 1)[0]);
        const anchor = rawPath.match(/#L(\d+)$/);
        if (anchor) lineAnchors.push({ repository, revision, path, line: Number(anchor[1]) });
        assert.ok(!(repository === 'vix' && path.startsWith('modules/cli/')),
          `${file}: link to CLI submodule content through its own repository and commit`);
        links.set(`${repository}:${revision}:${path}`, { repository, revision, path });
      }
    }
  }
}

for (const directory of publishedRoots) await walk(directory);

if (process.env.VIX_SOURCE_ROOT) {
  const sourceRoot = resolve(process.env.VIX_SOURCE_ROOT);
  const lineCounts = new Map();
  for (const { repository, revision, path } of links.values()) {
    const checkout = repository === 'cli' ? join(sourceRoot, 'modules/cli') : sourceRoot;
    execFileSync('git', ['-C', checkout, 'cat-file', '-e', `${revision}:${path}`],
      { stdio: 'pipe' });
  }
  for (const { repository, revision, path, line } of lineAnchors) {
    const key = `${repository}:${revision}:${path}`;
    if (!lineCounts.has(key)) {
      const checkout = repository === 'cli' ? join(sourceRoot, 'modules/cli') : sourceRoot;
      const body = execFileSync('git', ['-C', checkout, 'show', `${revision}:${path}`],
        { encoding: 'utf8' });
      lineCounts.set(key, body.split('\n').length);
    }
    assert.ok(line >= 1 && line <= lineCounts.get(key), `${key}: invalid line anchor ${line}`);
  }
}

console.log(`Pinned source links: ${links.size} unique Vix and CLI files` +
  (process.env.VIX_SOURCE_ROOT ? ' verified in local Git objects' : ' checked structurally'));
