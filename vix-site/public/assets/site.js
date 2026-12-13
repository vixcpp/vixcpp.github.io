(() => {
  const root = document.documentElement;
  const saved = localStorage.getItem('vix-theme');
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  document.querySelector('#theme-toggle')?.addEventListener('click', () => {
    const current = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = current === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    localStorage.setItem('vix-theme', next);
  });
  const input = document.querySelector('#docs-search');
  const results = document.querySelector('#search-results');
  if (!input || !results) return;
  let index;
  const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const search = async () => {
    if (!index) index = await fetch('/search-index.json').then(response => response.ok ? response.json() : []);
    const terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) { results.innerHTML = ''; return; }
    const matches = index.filter(page => terms.every(term => `${page.title} ${page.text}`.toLocaleLowerCase().includes(term))).slice(0, 20);
    results.innerHTML = matches.length ? matches.map(page => `<li><a href="${page.route}">${escape(page.title)}</a><small>${escape(page.description)}</small></li>`).join('') : '<li>No matching documentation pages.</li>';
  };
  input.addEventListener('input', search);
})();
