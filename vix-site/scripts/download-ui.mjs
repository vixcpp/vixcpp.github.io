import { readFileSync } from 'node:fs';

const french = JSON.parse(readFileSync(new URL('../src/i18n/download-ui-fr.json', import.meta.url), 'utf8'));
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const label = (locale, english) => locale === 'fr' ? french[english] : english;

export function hostIdentity(row) {
  if (row.os && row.arch) return { os: row.os, arch: row.arch };
  const match = /^(x86_64|aarch64)-(linux|macos|windows)(?:-|$)/.exec(row.target || '');
  if (!match) throw new Error(`Unknown host distribution: ${row.target}`);
  return { os: match[2], arch: match[1] };
}

export function renderHostPicker(rows, tag, locale = 'en', tableAnchor = 'host-distributions') {
  if (!rows.length) return '';
  return `<div class="host-picker" data-host-picker data-release="${escape(tag)}">` +
    `<div class="host-picker-result" data-host-result aria-live="polite"><a class="host-picker-primary" href="#${escape(tableAnchor)}">${escape(label(locale, 'Choose a platform from the downloads below'))}</a></div></div>`;
}
