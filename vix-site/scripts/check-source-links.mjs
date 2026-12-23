import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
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
      for (const match of body.matchAll(/https:\/\/github\.com\/vixcpp\/(vix|cli)\/(blob|tree)\/([^/\s)]+)\/([^\s)]+)/g)) {
        let [, repository, kind, revision, rawPath] = match;
        if (repository === 'vix' && revision === 'v2.9.0' && ['README.md', 'docs'].includes(rawPath))
          revision = '4a858cce2e5cd5dbcbac90ebb83fa9cac9400cef';
        if (!/^[a-f0-9]{40}$/.test(revision)) {
          assert.ok(file.startsWith(join(root, 'content/pages')),
            `${file}: documentation source link needs a pinned revision`);
          continue;
        }
        const path = decodeURIComponent(rawPath.split(/[?#]/, 1)[0]);
        const anchor = rawPath.match(/#L(\d+)$/);
        if (anchor && kind === 'blob') lineAnchors.push({ repository, revision, path, line: Number(anchor[1]) });
        assert.ok(!(repository === 'vix' && path.startsWith('modules/cli/')),
          `${file}: link to CLI submodule content through its own repository and commit`);
        links.set(`${repository}:${revision}:${path}`, { repository, revision, path });
      }
    }
  }
}

for (const directory of publishedRoots) await walk(directory);

const defaultSourceRoot = resolve(root, '../../vix');
const sourceRoot = process.env.VIX_SOURCE_ROOT ? resolve(process.env.VIX_SOURCE_ROOT)
  : existsSync(join(defaultSourceRoot, '.git')) ? defaultSourceRoot : null;
let unavailableCount = 0;
if (sourceRoot) {
  const lineCounts = new Map();
  const unavailable = new Set();
  for (const { repository, revision, path } of links.values()) {
    const checkout = repository === 'cli' ? join(sourceRoot, 'modules/cli') : sourceRoot;
    if (repository === 'cli' && !process.env.VIX_SOURCE_ROOT) {
      try {
        execFileSync('git', ['-C', checkout, 'cat-file', '-e', revision], { stdio: 'pipe' });
      } catch {
        unavailable.add(`${repository}:${revision}`);
        continue;
      }
    }
    assert.equal(execFileSync('git', ['-C', checkout, 'cat-file', '-t', revision],
      { encoding: 'utf8' }).trim(), 'commit', `Public GitHub source link uses a non-commit object: ${revision}`);
    execFileSync('git', ['-C', checkout, 'cat-file', '-e', `${revision}:${path}`],
      { stdio: 'pipe' });
  }
  for (const { repository, revision, path, line } of lineAnchors) {
    if (unavailable.has(`${repository}:${revision}`)) continue;
    const key = `${repository}:${revision}:${path}`;
    if (!lineCounts.has(key)) {
      const checkout = repository === 'cli' ? join(sourceRoot, 'modules/cli') : sourceRoot;
      const body = execFileSync('git', ['-C', checkout, 'show', `${revision}:${path}`],
        { encoding: 'utf8' });
      lineCounts.set(key, body.split('\n').length);
    }
    assert.ok(line >= 1 && line <= lineCounts.get(key), `${key}: invalid line anchor ${line}`);
  }
  unavailableCount = unavailable.size;
}

console.log(`Pinned source links: ${links.size} unique Vix and CLI paths` +
  (sourceRoot ? ` checked against available local Git commit objects (${unavailableCount} historical CLI revision(s) unavailable locally)` : ' checked structurally'));
