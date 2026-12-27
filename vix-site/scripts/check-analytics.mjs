import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import vm from 'node:vm';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = path => readFile(resolve(root, path), 'utf8');
const source = await read('public/assets/site.js');
const start = source.indexOf("  const analyticsNotice = ");
const end = source.indexOf("  const themeButton = ", start);
assert.ok(start >= 0 && end > start, 'Analytics block must exist');
const script = new vm.Script(source.slice(start, end));
const id = 'G-NBM0D6FDJR';
const disable = 'ga-disable-' + id;

function page(url, choice = null, unavailableStorage = false) {
  const handlers = new Map();
  const tags = [];
  const notice = { hidden: true, querySelector: () => null };
  const window = {};
  const storage = new Map(choice === null ? [] : [['vix-analytics-consent', choice]]);
  const localStorage = {
    getItem(key) {
      if (unavailableStorage) throw new Error('Storage unavailable');
      return storage.get(key) ?? null;
    },
    setItem(key, value) {
      if (unavailableStorage) throw new Error('Storage unavailable');
      storage.set(key, value);
    },
  };
  const document = {
    title: 'Vix.cpp Documentation',
    head: { append: tag => tags.push(tag) },
    createElement: type => ({ type }),
    querySelector(selector) {
      if (selector === '#analytics-notice') return notice;
      return { addEventListener: (event, callback) => handlers.set(selector, callback) };
    },
  };
  script.runInNewContext({ window, document, localStorage, location: new URL(url) });
  return { window, tags, notice, storage, click: selector => handlers.get(selector)() };
}
function configs(p) {
  return (p.window.dataLayer ?? []).filter(args => args[0] === 'config');
}
function assertNoTag(p) {
  assert.equal(p.tags.length, 0);
  assert.equal(configs(p).length, 0);
  assert.equal(p.window[disable], true);
}
function assertOneTag(p) {
  assert.equal(p.tags.length, 1);
  assert.equal(p.tags[0].src, 'https://www.googletagmanager.com/gtag/js?id=' + id);
  assert.equal(configs(p).length, 1);
  assert.equal(configs(p)[0][1], id);
  assert.equal(p.window[disable], false);
}
const url = 'https://www.vixcpp.com/fr/docs/?private=example#chapter';

test('no choice: no tag until explicit consent', () => {
  const p = page(url);
  assertNoTag(p);
  assert.equal(p.notice.hidden, false);
  p.click('#analytics-allow');
  assertOneTag(p);
  assert.equal(p.storage.get('vix-analytics-consent'), 'granted');
  assert.equal(p.notice.hidden, true);
});

test('saved grant: single config; sanitized page location and existing privacy flags', () => {
  const p = page(url, 'granted');
  assertOneTag(p);
  const options = configs(p)[0][2];
  assert.equal(options.page_title, 'Vix.cpp Documentation');
  assert.equal(options.page_path, '/fr/docs/');
  assert.equal(options.page_location, 'https://www.vixcpp.com/fr/docs/');
  assert.equal(options.allow_google_signals, false);
  assert.equal(options.allow_ad_personalization_signals, false);
  p.click('#analytics-allow');
  assertOneTag(p);
});

test('saved denial: no tag, later grant enables collection', () => {
  const p = page(url, 'denied');
  assertNoTag(p);
  assert.equal(p.notice.hidden, true);
  p.click('#analytics-settings');
  assert.equal(p.notice.hidden, false);
  p.click('#analytics-allow');
  assertOneTag(p);
});

test('decline then grant on the same page', () => {
  const p = page(url);
  p.click('#analytics-decline');
  assertNoTag(p);
  assert.equal(p.storage.get('vix-analytics-consent'), 'denied');
  p.click('#analytics-allow');
  assertOneTag(p);
});

test('withdraw and regrant without a duplicate tag or config', () => {
  const p = page(url, 'granted');
  p.click('#analytics-decline');
  assert.equal(p.window[disable], true);
  assert.equal(p.storage.get('vix-analytics-consent'), 'denied');
  p.click('#analytics-allow');
  assertOneTag(p);
});

test('invalid stored choice does not grant consent', () => {
  const p = page(url, 'unexpected');
  assertNoTag(p);
  assert.equal(p.notice.hidden, false);
});

test('unavailable storage still requires an explicit choice', () => {
  const p = page(url, null, true);
  assertNoTag(p);
  p.click('#analytics-allow');
  assertOneTag(p);
  p.click('#analytics-decline');
  assert.equal(p.window[disable], true);
});

test('apex production host is supported too', () => {
  assertOneTag(page('https://vixcpp.com/docs/', 'granted'));
});

for (const excluded of [
  'https://archive.vixcpp.com/',
  'https://docs.vixcpp.com/',
  'https://blog.vixcpp.com/',
  'https://registry.vixcpp.com/',
  'https://vixcpp-preview.vercel.app/',
  'http://localhost:3000/',
  'http://www.vixcpp.com/',
  'https://www.vixcpp.com:444/',
  'https://www.vixcpp.com.example.org/',
]) {
  test('excluded host: ' + excluded, () => {
    const p = page(excluded, 'granted');
    assertNoTag(p);
    p.click('#analytics-allow');
    assertNoTag(p);
  });
}

test('both privacy notices identify the production property', async () => {
  for (const path of [
    'content/pages/privacy/index.md',
    'src/translations/fr/privacy/index.md',
  ]) {
    const notice = await read(path);
    assert.ok(notice.includes(id), path);
    assert.ok(!notice.includes('G-1B67VYZMXF'), path);
  }
});
