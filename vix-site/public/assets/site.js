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
  for (const block of document.querySelectorAll('.prose pre')) {
    const code = block.querySelector('code');
    if (!code) continue;
    const button = document.createElement('button');
    button.className = 'code-copy';
    button.type = 'button';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        button.textContent = 'Copied';
        setTimeout(() => { button.textContent = 'Copy'; }, 1800);
      } catch { button.textContent = 'Copy unavailable'; }
    });
    block.append(button);
  }
  const input = document.querySelector('#docs-search');
  const results = document.querySelector('#search-results');
  if (!input || !results) return;
  let index;
  const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const search = async () => {
    if (!index) index = await fetch('/search-index.json').then(response => response.ok ? response.json() : []);
    const terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) { results.innerHTML = ''; return; }
    const matches = index.flatMap(page => {
      const title = page.title.toLocaleLowerCase();
      const body = page.text.toLocaleLowerCase();
      const headings = page.headings || [];
      if (!terms.every(term => `${title} ${body}`.includes(term))) return [];
      const matchedHeading = headings.find(heading => terms.every(term => heading.label.toLocaleLowerCase().includes(term)));
      const score = terms.every(term => title.includes(term)) ? 3 : matchedHeading ? 2 : 1;
      return [{ page, heading: matchedHeading, score }];
    }).sort((a, b) => b.score - a.score || a.page.title.localeCompare(b.page.title)).slice(0, 15);
    results.innerHTML = matches.length ? matches.map(({ page, heading }) => `<li><a href="${page.route}${heading ? `#${heading.id}` : ''}">${escape(page.title)}${heading ? ` · ${escape(heading.label)}` : ''}</a><small>${escape(page.description)}</small></li>`).join('') : '<li>No matching documentation pages.</li>';
  };
  input.addEventListener('input', search);
})();
