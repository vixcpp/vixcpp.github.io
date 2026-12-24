export function matchesReleaseVersion(query, tag) {
  const needle = String(query || '').trim().toLowerCase().replace(/^v/, '');
  return !needle || String(tag || '').toLowerCase().replace(/^v/, '').includes(needle);
}

if (typeof document !== 'undefined') {
  const host = document.querySelector('[data-release-filter]');
  if (host) {
    const french = document.documentElement.lang === 'fr';
    const label = document.createElement('label');
    label.textContent = french ? 'Rechercher une version' : 'Find a version';
    const input = document.createElement('input');
    input.type = 'search';
    input.autocomplete = 'off';
    input.placeholder = french ? 'Exemple : 2.8.4' : 'Example: 2.8.4';
    label.append(input);
    const status = document.createElement('p');
    status.className = 'release-filter-status';
    status.setAttribute('role', 'status');
    host.append(label, status);
    const links = [...document.querySelectorAll('[data-release-version]')];
    const update = () => {
      let count = 0;
      for (const link of links) {
        const visible = matchesReleaseVersion(input.value, link.dataset.releaseVersion);
        link.closest('tr').hidden = !visible;
        if (visible) count++;
      }
      for (const series of document.querySelectorAll('[id^="series-"]'))
        series.hidden = !series.querySelector('tr:not([hidden]) td');
      status.textContent = french
        ? `${count} ${count === 1 ? 'version' : 'versions'}`
        : `${count} ${count === 1 ? 'release' : 'releases'}`;
    };
    input.addEventListener('input', update);
    update();
  }
}
