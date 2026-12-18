import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFile(join(root, path), 'utf8');
const source = await read('src/content/docs/toolchain/dependencies/index.md');
const html = await read('dist/docs/toolchain/dependencies/index.html');
const search = JSON.parse(await read('dist/search-index.json'));
const headings = [...source.matchAll(/^## (.+)$/gm)].map((match) => match[1]);
assert.deepEqual(headings, [
  'Add a dependency', 'Use a package in your project', 'Install the locked graph',
  'Update or remove a requirement', 'Project and package files',
  'How resolution affects your project', 'Reproduce selections and work offline',
  'Troubleshooting', 'Related references', 'Source code',
]);
assert.ok(!source.includes('—'), 'Dependencies prose must not contain an em dash');
for (const [command, syntax] of [
  ['add', 'vix add <git-url> --commit <object-id>'],
  ['add', 'vix add <publisher>/<package> --version compatible=<version>'],
  ['install', 'vix install --offline'],
  ['update', 'vix update'],
  ['remove', 'vix remove <git-url>'],
  ['build', 'vix build'],
]) {
  assert.ok(source.includes(syntax), `Missing public syntax: ${syntax}`);
  assert.ok(source.includes(`/docs/toolchain/commands/${command}/`), `Missing ${command} reference`);
}
for (const path of [
  '/docs/toolchain/manifests/vix-toml/', '/docs/toolchain/manifests/vix-package-toml/',
  '/docs/toolchain/manifests/vix-lock/', '/docs/toolchain/manifests/registries-toml/',
  '/docs/toolchain/registry/', '/docs/toolchain/build-system/', '/docs/diagnostics/',
]) assert.ok(source.includes(path), `Missing reference ${path}`);
const toml = source.match(/```toml\n([\s\S]*?)\n```/)?.[1];
assert.ok(toml, 'Missing package-use manifest');
const parsed = JSON.parse(execFileSync('python3', ['-c',
  'import json,sys\ntry: import tomllib as toml\nexcept ImportError: import tomli as toml\nprint(json.dumps(toml.loads(sys.stdin.read())))'],
  { input: toml, encoding: 'utf8' }));
assert.equal(parsed.format, 1);
assert.equal(parsed.packages[0].alias, parsed.targets[0]['package-uses'][0].package);
assert.equal(parsed.targets[0]['package-uses'][0].visibility, 'private');
assert.equal(parsed.targets[0]['package-uses'][0].target, 'core');
for (const phrase of [
  'does not install package content or build the project',
  'does not choose newer versions, edit the manifest, or compile targets',
  'no per-package selector',
  'A lockfile preserves dependency selection, not identical compiler output',
  'cannot discover a new remote revocation',
  'not a claim that the package exists',
  'published 3.0.1 CLI constructs a verified package build graph',
  'An endpoint that cannot be reached or authenticated prevents online resolution',
  'Vix 3.0.2 includes the public recovery trust anchor for the official Registry',
  '484e4c92819ad6144dfcc9de8dbafb5b0845359a',
]) assert.ok(source.includes(phrase), `Missing contract boundary: ${phrase}`);
for (const path of ['manifests/vix-toml', 'commands/build', 'commands/run']) {
  const body = await read(`src/content/docs/toolchain/${path}/index.md`);
  assert.ok(body.includes(path === 'manifests/vix-toml'
    ? 'published Vix 3.0.0 and 3.0.1 CLI sources' : 'published Vix 3.0.1 CLI'),
  `${path} lacks corrected current behavior`);
}
assert.match(html, /<h1[^>]*>Dependencies and packages<\/h1>/);
assert.ok(html.indexOf('Add a dependency') < html.indexOf('How resolution affects your project'));
assert.ok(search.some((entry) => entry.route === '/docs/toolchain/dependencies/' && entry.text.includes('vix install --offline')));
console.log('Dependencies: workflows, command syntax, TOML example, current package graph, links and rendered page verified');
