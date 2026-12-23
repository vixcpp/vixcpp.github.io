import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const site = resolve(import.meta.dirname, '..');
const vix = resolve(site, '../../vix');
const cli = resolve(site, '../../cli');
const sources = [
  'src/content/docs/index.md',
  'src/content/docs/installation/migration/v2-to-v3/index.md',
  'src/content/docs/installation/verification/index.md',
  'src/content/docs/learn/first-program/index.md',
  'src/content/docs/learn/first-project/index.md',
  'src/translations/fr/docs/index.md',
  'src/translations/fr/docs/installation/migration/v2-to-v3/index.md',
  'src/translations/fr/docs/installation/verification/index.md',
  'src/translations/fr/learn/first-program/index.md',
  'src/translations/fr/learn/first-project/index.md',
];
const expected = new Set([
  'https://github.com/vixcpp/vix/blob/v2.9.0/README.md',
  'https://github.com/vixcpp/vix/releases/tag/v2.9.0',
  'https://github.com/vixcpp/vix/tree/v2.9.0/docs',
  'https://github.com/rixcpp/rix',
  'https://www.rixcpp.org/',
  'https://www.rixcpp.org/docs/',
  'https://vixcpp.com/downloads/verify.mjs',
]);
const external = source => new Set([...source.matchAll(/https:\/\/[^\s\"'<>\)]+/g)].map(match => match[0]));
const english = new Set();
const french = new Set();
for (const file of sources) {
  const source = await readFile(join(site, file), 'utf8');
  assert.ok(!source.includes('https://github.com/vixcpp/vix.cpp'), `${file}: obsolete repository URL`);
  const destination = file.startsWith('src/translations/') ? french : english;
  for (const url of external(source)) {
    assert.ok(expected.has(url), `${file}: unreviewed external URL ${url}`);
    destination.add(url);
  }
}
assert.deepEqual([...english].sort(), [...french].sort(), 'English and French external links differ');
assert.deepEqual([...english].sort(), [...expected].sort(), 'Historical or Rix references are missing');
const historicalReadme = execFileSync('git', ['-C', vix, 'show', 'v2.9.0:README.md'], { encoding: 'utf8' });
assert.match(historicalReadme, /Vix\.cpp/);
assert.match(historicalReadme, /vix\.app/);
assert.equal(execFileSync('git', ['-C', vix, 'rev-parse', 'v2.9.0^{commit}'], { encoding: 'utf8' }).trim(), '4a858cce2e5cd5dbcbac90ebb83fa9cac9400cef');
execFileSync('git', ['-C', vix, 'cat-file', '-e', 'v2.9.0:docs'], { encoding: 'utf8' });
assert.match(await readFile(join(site, 'public/downloads/verify.mjs'), 'utf8'), /Ed25519/);
for (const prefix of ['dist', 'dist/fr']) {
  const html = await readFile(join(site, prefix, 'docs/installation/migration/v2-to-v3/index.html'), 'utf8');
  for (const url of expected) if (url !== 'https://vixcpp.com/downloads/verify.mjs')
    assert.ok(html.includes(`href="${url}"`), `${prefix}: missing ${url}`);
  const verification = await readFile(join(site, prefix, 'docs/installation/verification/index.html'), 'utf8');
  assert.ok(verification.includes('https://vixcpp.com/downloads/verify.mjs'));
}
// Generated status pages cite pinned source and regression files. Check the Git
// objects, because a syntactically valid GitHub URL can still point nowhere.
const pinned = new Set();
for (const entry of await readdir(join(site, 'dist/docs/statuses'), { withFileTypes: true })) {
  if (!entry.isDirectory() || !entry.name.startsWith('vix-3-')) continue;
  const html = await readFile(join(site, 'dist/docs/statuses', entry.name, 'index.html'), 'utf8');
  for (const match of html.matchAll(/href="https:\/\/github\.com\/vixcpp\/(vix|cli)\/blob\/([a-f0-9]{40})\/([^"#]+)"/g)) {
    const [, repo, revision, path] = match;
    pinned.add(`${repo}:${revision}:${path}`);
  }
}
for (const entry of pinned) {
  const [repo, revision, ...parts] = entry.split(':');
  execFileSync('git', ['-C', repo === 'vix' ? vix : cli, 'cat-file', '-e', `${revision}:${parts.join(':')}`], { stdio: 'pipe' });
}
assert.ok(pinned.size >= 8, 'Status pages lost pinned source references');
if (process.argv.includes('--live')) {
  const terms = new Map([
    ['https://github.com/vixcpp/vix/blob/v2.9.0/README.md', ['Vix.cpp', 'vix.app']],
    ['https://github.com/vixcpp/vix/releases/tag/v2.9.0', ['v2.9.0', 'Releases']],
    ['https://github.com/vixcpp/vix/tree/v2.9.0/docs', ['v2.9.0', 'docs']],
    ['https://github.com/rixcpp/rix', ['Rix', 'web framework']],
    ['https://www.rixcpp.org/', ['Rix', 'framework']],
    ['https://www.rixcpp.org/docs/', ['Rix', 'Framework', '0.1.0', 'middleware']],
    ['https://vixcpp.com/downloads/verify.mjs', ['Ed25519', 'manifestPath']],
  ]);
  for (const [url, expectedTerms] of terms) {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000), headers: { 'User-Agent': 'Vix-docs-link-check/1.0' } });
    assert.ok(response.ok, `${url}: HTTP ${response.status}`);
    const acceptedUrl = url === 'https://vixcpp.com/downloads/verify.mjs'
      ? 'https://www.vixcpp.com/downloads/verify.mjs' : url;
    assert.equal(response.url.replace(/\/$/, ''), acceptedUrl.replace(/\/$/, ''), `${url}: unexpected redirect`);
    const body = await response.text();
    for (const term of expectedTerms) assert.ok(body.toLowerCase().includes(term.toLowerCase()), `${url}: expected ${term}`);
  }
  console.log('Phase 1 external destinations: seven live pages and their expected content verified');
}
console.log('Phase 1 external destinations: exact URL allowlist, French/English parity and Vix 2 tag contents checked');
