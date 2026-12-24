import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { detectHost, recommendHost } from '../public/assets/download-recommendation.mjs';
import { highestStable } from './release-versions.mjs';

const root = resolve(import.meta.dirname, '..');
const source = JSON.parse(await readFile(join(root, 'content/releases.json'), 'utf8'));
const current = highestStable(source.releases, (_, parts) => parts[0] >= 3);
assert.ok(current?.tag);
assert.equal(highestStable([
  { tag: 'v3.0.3', prerelease: false },
  { tag: 'v3.1.0-rc1', prerelease: true },
  { tag: 'v3.0.2', prerelease: false },
]).tag, 'v3.0.3');
assert.equal(highestStable([
  { tag: 'v3.0.2', prerelease: false },
  { tag: 'v3.0.3', prerelease: false },
]).tag, 'v3.0.3');

const rows = [
  ['linux', 'x86_64'], ['linux', 'aarch64'],
  ['macos', 'x86_64'], ['macos', 'aarch64'], ['windows', 'x86_64'],
].map(([os, arch]) => ({ os, arch, url: `https://example.test/${os}/${arch}` }));
const hints = (platform, architecture, bitness = '64') => ({
  userAgentData: { platform, getHighEntropyValues: async () => ({ platform, architecture, bitness }) },
});
for (const [browser, expectedOS, expectedArch] of [
  [hints('Linux', 'x86'), 'linux', 'x86_64'],
  [hints('Linux', 'arm'), 'linux', 'aarch64'],
  [hints('macOS', 'x86'), 'macos', 'x86_64'],
  [hints('macOS', 'arm'), 'macos', 'aarch64'],
  [hints('Windows', 'x86'), 'windows', 'x86_64'],
  [hints('Windows', 'arm'), 'windows', 'aarch64'],
  [{ userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }, 'windows', 'x86_64'],
  [{ userAgent: 'Mozilla/5.0 (X11; Linux x86_64)' }, 'linux', 'x86_64'],
  [{ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 13_0)', platform: 'MacIntel' }, 'macos', null],
  [{ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 13_0)', platform: 'MacIntel', maxTouchPoints: 5 }, 'ios', null],
  [{ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)' }, 'ios', null],
  [{ userAgent: 'Mozilla/5.0 (Linux; Android 15; Pixel)' }, 'android', null],
  [{ userAgentData: { platform: 'Linux' }, userAgent: 'Mozilla/5.0' }, 'linux', null],
  [{ userAgent: 'Mozilla/5.0' }, null, null],
  [{ userAgentData: { platform: 'macOS', getHighEntropyValues: async () => { throw new Error('unavailable'); } } }, 'macos', null],
]) {
  const detected = await detectHost(browser);
  assert.deepEqual([detected.os, detected.arch], [expectedOS, expectedArch]);
  const recommendation = recommendHost(detected, rows);
  assert.equal(recommendation?.os || null, expectedArch && !(expectedOS === 'windows' && expectedArch === 'aarch64') ? expectedOS : null);
}
assert.equal(recommendHost({ os: 'windows', arch: 'aarch64' }, rows), null);
assert.equal(recommendHost({ os: 'linux', arch: null }, rows), null);
assert.equal(recommendHost({ os: 'linux', arch: 'x86_64' }, [...rows, rows[0]]), null);
assert.equal(recommendHost({ os: 'linux', arch: 'x86_64' }, [{ ...rows[0], url: 'https://example.test/v3.0.0' }]).url,
  'https://example.test/v3.0.0');

for (const [tag, locale] of [['v3.0.2', ''], ['v3.0.2', 'fr/'], ['v3.0.0', ''], ['v3.0.0', 'fr/']]) {
  const page = await readFile(join(root, 'dist', locale, 'releases', tag, 'index.html'), 'utf8');
  const links = [...page.matchAll(/data-host-asset [^>]*href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(links.length, 5);
  assert.ok(links.every(url => url.includes(`/releases/download/${tag}/`)));
  assert.ok(page.includes('id="host-distributions"'));
  assert.ok(!page.includes('data-host-controls'));
  assert.ok(!page.includes('host-picker-options'));
}
for (const locale of ['', 'fr/']) {
  const page = await readFile(join(root, 'dist', locale, 'downloads/index.html'), 'utf8');
  const links = [...page.matchAll(/data-host-asset [^>]*href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(links.length, 5);
  assert.ok(links.every(url => url.includes(`/releases/download/${current.tag}/`)));
  assert.ok(page.includes('id="host-distributions"'));
  assert.ok(!page.includes('data-host-controls'));
  assert.ok(!page.includes('host-picker-options'));
}
console.log('Download recommendation: browser hints, reduced agents, mobile fallbacks, manual choices, and version-scoped static links verified');
