(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('#theme-toggle');
  const describeThemeAction = () => {
    const label = root.dataset.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';
    themeButton?.setAttribute('aria-label', label);
    themeButton?.setAttribute('title', label);
  };
  describeThemeAction();
  themeButton?.addEventListener('click', () => {
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('vix-theme', next); } catch { /* browsing without storage */ }
    describeThemeAction();
  });
  const docsSidebar = document.querySelector('.sidebar');
  const docsToggle = document.querySelector('.docs-nav-toggle');
  if (docsSidebar && docsToggle) {
    const mobile = matchMedia('(max-width: 800px)');
    const update = () => {
      docsToggle.hidden = !mobile.matches;
      docsSidebar.classList.toggle('mobile-nav-collapsed', mobile.matches);
      docsToggle.setAttribute('aria-expanded', String(!mobile.matches));
    };
    update();
    mobile.addEventListener('change', update);
    docsToggle.addEventListener('click', () => {
      const collapsed = docsSidebar.classList.toggle('mobile-nav-collapsed');
      docsToggle.setAttribute('aria-expanded', String(!collapsed));
    });
  }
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
  let indexPromise;
  const escape = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const search = async () => {
    const terms = input.value.toLocaleLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!terms.length) { results.innerHTML = ''; return; }
    indexPromise ||= fetch('/search-index.json').then(response => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    });
    let index;
    try { index = await indexPromise; }
    catch { results.innerHTML = '<li>Documentation search is unavailable.</li>'; return; }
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
  input.addEventListener('keydown', event => {
    if (event.key === 'Escape') { input.value = ''; results.innerHTML = ''; }
    if (event.key === 'ArrowDown') {
      const first = results.querySelector('a');
      if (first) { event.preventDefault(); first.focus(); }
    }
  });
})();
