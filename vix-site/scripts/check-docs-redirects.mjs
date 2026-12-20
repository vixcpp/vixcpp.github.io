import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const config = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'));
assert.equal(config.outputDirectory, 'dist');
assert.ok(Array.isArray(config.redirects));
const legacy = config.redirects.filter(rule => rule.has?.some(condition => condition.type === 'host'));
assert.ok(legacy.length > 0);
const sources = new Set();
for (const rule of legacy) {
  assert.equal(rule.permanent, true, `Legacy redirect is not HTTP 308: ${rule.source}`);
  assert.deepEqual(rule.has, [{ type: 'host', value: { eq: 'docs.vixcpp.com' } }]);
  assert.ok(!sources.has(rule.source), `Duplicate legacy redirect: ${rule.source}`);
  sources.add(rule.source);
  assert.match(rule.destination, /^https:\/\/(?:www|archive)\.vixcpp\.com\//);
  if (rule.destination.startsWith('https://www.vixcpp.com/')) {
    const destinations = rule.destination.includes(':command')
      ? 'add build dev fmt install new publish remove run update upgrade'.split(' ').map(command => rule.destination.replace(':command', command))
      : rule.destination.includes(':section')
        ? 'learn downloads engineering news community'.split(' ').map(section => rule.destination.replace(':section', section))
      : [rule.destination];
    for (const destination of destinations) {
      const path = new URL(destination).pathname;
      const file = path.endsWith('.xml') || path.endsWith('.txt')
        ? join(root, 'dist', path.slice(1))
        : join(root, 'dist', path.slice(1), 'index.html');
      assert.ok((await stat(file)).isFile(), `Legacy destination is not published: ${path}`);
    }
  }
}
assert.equal(legacy[0].source, '/');
assert.equal(legacy[0].destination, 'https://www.vixcpp.com/docs/');
assert.equal(legacy.at(-1).source, '/:path(.*)');
assert.equal(legacy.at(-1).destination, 'https://archive.vixcpp.com/:path');
assert.deepEqual(config.redirects.filter(rule => !rule.has), [
  { source: '/install', destination: '/downloads/', permanent: true },
  { source: '/blog', destination: '/news/', permanent: true },
]);
console.log(`Legacy docs redirects: ${legacy.length} host-scoped HTTP 308 rules, destinations and fallback verified`);
