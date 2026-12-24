import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { Script } from 'node:vm';
import { consoleMarkup, isTerminalFence } from './terminal-markup.mjs';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFile(join(root, path), 'utf8');
const [home, standard, tls, archive, css, js, installation, firstProject, firstProgram] = await Promise.all([
  read('dist/index.html'),
  read('dist/docs/standard/results/index.html'),
  read('dist/docs/domains/tls/index.html'),
  read('dist/downloads/archive/index.html'),
  read('dist/assets/site.css'),
  read('dist/assets/site.js'),
  read('dist/docs/installation/linux/index.html'),
  read('dist/learn/first-project/index.html'),
  read('dist/learn/first-program/index.html'),
]);

for (const [route, html] of [['/', home], ['/docs/standard/results/', standard],
  ['/docs/domains/tls/', tls], ['/downloads/archive/', archive]]) {
  const themeScript = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
  assert.ok(themeScript?.includes("localStorage.getItem('vix-theme')"), `Missing theme initialization: ${route}`);
  assert.doesNotThrow(() => new Script(themeScript), `Invalid theme initialization: ${route}`);
}

assert.match(home, /class="code-panel code-panel--source"[\s\S]*?<span class="code-label">main\.cpp<\/span>/);
assert.match(home, /class="code-panel code-panel--terminal" data-has-commands="true"[\s\S]*?<span class="code-label">Terminal<\/span>/);
assert.match(home, /<span class="terminal-prompt">\$ <\/span><span class="terminal-command">vix main\.cpp<\/span>/);
assert.match(standard, /class="code-panel code-panel--source"[\s\S]*?<span class="code-label">C\+\+<\/span>/);
assert.match(standard, /class="code-panel code-panel--terminal"/);
assert.match(tls, /class="code-panel code-panel--source"[\s\S]*?<span class="code-label">Bash<\/span>/);
assert.match(tls, /class="code-panel code-panel--terminal"/);
assert.match(archive, /class="code-panel code-panel--source"/);
assert.match(installation, /class="code-panel code-panel--terminal"/);
assert.match(firstProject, /class="code-panel code-panel--terminal" data-has-commands="true"/);
assert.match(firstProject, /class="language-console"/);
assert.match(firstProject, /class="language-toml"/);
assert.match(firstProject, /class="language-cpp"/);
assert.match(firstProgram, /class="language-console"/);
assert.match(firstProgram, /class="language-cpp"/);
assert.equal(isTerminalFence('console'), true);
assert.equal(isTerminalFence('terminal'), true);
assert.equal(isTerminalFence('bash'), false);
const escapeHtml = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const sample = '$ vix --version\nvix 3.0.2\n$ vix install\nInstalled 1 package\n$ vix run\nHello from Vix Registry!';
const marked = consoleMarkup(sample, escapeHtml);
assert.equal(marked.commandCount, 3);
assert.equal((marked.html.match(/class="terminal-prompt"/g) || []).length, 3);
assert.match(marked.html, /vix 3\.0\.2\n<span class="terminal-prompt">/);
assert.equal([...marked.html.matchAll(/class="terminal-command">([^<]*)<\/span>/g)].map((match) => match[1]).join('\n'), 'vix --version\nvix install\nvix run');
const literal = consoleMarkup('\\$ price < 2 & more\n$ echo "ok"', escapeHtml);
assert.equal(literal.commandCount, 1);
assert.match(literal.html, /^\$ price &lt; 2 &amp; more\n/);
assert.match(literal.html, /echo "ok"/);
const continued = consoleMarkup('$ node verify.mjs KEY \\\n  manifest.toml signature.toml', escapeHtml);
assert.equal(continued.commandCount, 1);
assert.equal([...continued.html.matchAll(/class="terminal-command">([^<]*)<\/span>/g)].map((match) => match[1]).join('\n'), 'node verify.mjs KEY \\\n  manifest.toml signature.toml');
const diagnostic = consoleMarkup('error[R0000]: Failed <file>\nwarning[W0001]: Check path\n  = note: Retry later\nordinary output', escapeHtml);
assert.match(diagnostic.html, /class="terminal-diagnostic--error">error\[R0000\]: Failed &lt;file&gt;<\/span>/);
assert.match(diagnostic.html, /class="terminal-diagnostic--warning">warning\[W0001\]: Check path<\/span>/);
assert.match(diagnostic.html, /class="terminal-diagnostic--note">  = note: Retry later<\/span>/);
assert.ok(diagnostic.html.endsWith('ordinary output'));
assert.match(css, /--source-header-bg: #[0-9a-f]{6};/);
assert.match(css, /--source-body-bg: #[0-9a-f]{6};/);
assert.match(css, /--terminal-body-bg: #[0-9a-f]{6};/);
assert.match(css, /\.code-panel--source \{[^}]*--syntax-comment:/);
assert.match(css, /\.code-panel--terminal \.code-header \{/);
assert.match(js, /addCopy\(ui\.copyCommands, 'copy-commands'/);
assert.match(js, /addCopy\(terminal \? ui\.copyTranscript : ui\.copy/);
for (const locale of ['en', 'fr']) {
  const messages = JSON.parse(await read(`src/i18n/${locale}.json`));
  for (const key of ['copy', 'copyCommands', 'copyTranscript', 'copied', 'unavailable', 'searchPlaceholder'])
    assert.ok(messages.ui[key], `Missing ${locale} code-panel label: ${key}`);
}
assert.match(js, /panel\.classList\.contains\('code-panel--terminal'\)/);
const color = (name) => css.match(new RegExp(`--${name}: (#[0-9a-f]{6});`))?.[1];
const luminance = (hex) => {
  assert.ok(hex, 'Missing example color token');
  const channels = [1, 3, 5].map((position) => parseInt(hex.slice(position, position + 2), 16) / 255)
    .map((value) => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
};
const contrast = (a, b) => {
  const values = [luminance(color(a)), luminance(color(b))].sort((x, y) => x - y);
  return (values[1] + .05) / (values[0] + .05);
};
for (const [foreground, background] of [
  ['source-header-ink', 'source-header-bg'], ['example-ink', 'source-body-bg'],
  ['example-ink', 'terminal-body-bg'],
  ['terminal-prompt-ink', 'terminal-body-bg'], ['terminal-command-ink', 'terminal-body-bg'],
]) assert.ok(contrast(foreground, background) >= 4.5, `${foreground} lacks normal-text contrast`);
console.log('Source and terminal panels: labels, themes, Bash distinction and copy controls verified');
