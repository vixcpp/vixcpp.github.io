const messages = {
  en: {
    choose: 'Choose a platform from the downloads below',
    osOnly: 'Choose an architecture for {os} below.',
    mobile: 'Vix has no host distribution for this device. Choose the computer where Vix will run.',
    unavailable: 'No matching host distribution is published. Choose from the table below.',
    download: 'Download for {platform}',
    downloadLabel: 'Download Vix {version} for {platform}',
  },
  fr: {
    choose: 'Choisissez une plateforme parmi les téléchargements ci-dessous',
    osOnly: 'Choisissez une architecture pour {os} ci-dessous.',
    mobile: 'Vix ne propose pas de distribution hôte pour cet appareil. Choisissez l’ordinateur sur lequel Vix sera exécuté.',
    unavailable: 'Aucune distribution hôte correspondante n’est publiée. Choisissez dans le tableau ci-dessous.',
    download: 'Télécharger pour {platform}',
    downloadLabel: 'Télécharger Vix {version} pour {platform}',
  },
};
const osNames = { linux: 'Linux', macos: 'macOS', windows: 'Windows' };
const format = (text, values) => text.replace(/\{(\w+)\}/g, (_, key) => values[key] || '');
const platformName = row => `${osNames[row.os]} ${row.os === 'macos'
  ? row.arch === 'aarch64' ? 'Apple Silicon' : 'Intel'
  : row.arch === 'aarch64' ? 'ARM64' : 'x86-64'}`;

function normalizeOS(value) {
  const text = String(value || '').toLowerCase();
  if (/android/.test(text)) return 'android';
  if (/ipad|iphone|ipod|ios/.test(text)) return 'ios';
  if (/mac/.test(text)) return 'macos';
  if (/win/.test(text)) return 'windows';
  if (/linux/.test(text)) return 'linux';
  return null;
}

function normalizeArch(value, bitness = '') {
  const text = String(value || '').toLowerCase();
  if (/aarch64|arm64/.test(text) || text === 'arm' && String(bitness) === '64') return 'aarch64';
  if (/x86_64|amd64|x64/.test(text) || text === 'x86' && String(bitness) === '64') return 'x86_64';
  return null;
}

export async function detectHost(navigatorLike) {
  const ua = String(navigatorLike?.userAgent || '');
  const platform = String(navigatorLike?.platform || '');
  const ipadDesktopUA = platform === 'MacIntel' && Number(navigatorLike?.maxTouchPoints) > 1;
  let os = ipadDesktopUA ? 'ios' : normalizeOS(navigatorLike?.userAgentData?.platform) ||
    normalizeOS(ua) || normalizeOS(platform);
  let arch = null;
  const clientHints = navigatorLike?.userAgentData;
  if (typeof clientHints?.getHighEntropyValues === 'function') {
    try {
      const hints = await clientHints.getHighEntropyValues(['platform', 'architecture', 'bitness']);
      if (!ipadDesktopUA) os = normalizeOS(hints.platform) || os;
      arch = normalizeArch(hints.architecture, hints.bitness);
    } catch { /* Reduced or unavailable hints leave the architecture unknown. */ }
  }
  if (!arch) arch = normalizeArch(ua);
  if (os === 'android' || os === 'ios') arch = null;
  return { os, arch, certainty: arch && os ? 'reported' : 'unknown' };
}

export function recommendHost(detected, rows) {
  if (!detected?.os || !detected.arch) return null;
  const matches = rows.filter(row => row.os === detected.os && row.arch === detected.arch);
  return matches.length === 1 ? matches[0] : null;
}

function initPicker(picker) {
  const locale = document.documentElement.lang === 'fr' ? 'fr' : 'en';
  const t = messages[locale];
  const rows = [...document.querySelectorAll('[data-host-asset]')].map(anchor => ({
    os: anchor.dataset.os, arch: anchor.dataset.arch, url: anchor.href,
  }));
  const result = picker.querySelector('[data-host-result]');
  detectHost(navigator).then(detected => {
    const found = recommendHost(detected, rows);
    if (found) {
      const link = document.createElement('a');
      link.className = 'button host-picker-primary';
      link.href = found.url;
      link.textContent = format(t.download, { platform: platformName(found) });
      link.setAttribute('aria-label', format(t.downloadLabel,
        { version: picker.dataset.release.slice(1), platform: platformName(found) }));
      result.replaceChildren(link);
      return;
    }
    const message = detected.os === 'android' || detected.os === 'ios' ? t.mobile :
      detected.os && !detected.arch && osNames[detected.os] ? format(t.osOnly, { os: osNames[detected.os] }) :
        detected.os && detected.arch ? t.unavailable : t.choose;
    const paragraph = document.createElement('p');
    paragraph.textContent = message;
    const link = document.createElement('a');
    link.href = '#host-distributions';
    link.textContent = t.choose;
    result.replaceChildren(paragraph, link);
  });
}

if (typeof document !== 'undefined') {
  for (const picker of document.querySelectorAll('[data-host-picker]')) initPicker(picker);
}
