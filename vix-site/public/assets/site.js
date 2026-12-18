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
  const mainNav = document.querySelector('.nav-inner');
  const currentNav = mainNav?.querySelector('[aria-current="page"]');
  if (mainNav && currentNav) requestAnimationFrame(() => {
    const area = mainNav.getBoundingClientRect();
    const item = currentNav.getBoundingClientRect();
    if (item.left < area.left + 8) mainNav.scrollLeft -= area.left + 8 - item.left;
    else if (item.right > area.right - 8) mainNav.scrollLeft += item.right - area.right + 8;
  });
  const docsSidebar = document.querySelector('.sidebar');
  const docsToggle = document.querySelector('.docs-nav-toggle');
  if (docsSidebar && docsToggle) {
    const sidebarContent = docsSidebar.querySelector('.sidebar-inner');
    const active = docsSidebar.querySelector('a[aria-current="page"]');
    for (const section of docsSidebar.querySelectorAll('details[data-nav-key]')) {
      const key = `vix-nav:${section.dataset.navKey}`;
      let saved = null;
      try {
        saved = sessionStorage.getItem(key);
        if (saved) section.open = saved === 'open';
      } catch { /* storage may be unavailable */ }
      if (active && section.contains(active) && !(section.dataset.navKey === 'group:Toolchain' && saved === 'closed')) section.open = true;
      section.addEventListener('toggle', () => {
        try { sessionStorage.setItem(key, section.open ? 'open' : 'closed'); } catch { /* storage may be unavailable */ }
      });
    }
    try { sidebarContent.scrollTop = Number(sessionStorage.getItem('vix-sidebar-scroll')) || 0; }
    catch { /* storage may be unavailable */ }
    requestAnimationFrame(() => {
      if (!active) return;
      const area = sidebarContent.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      if (item.top < area.top + 20) sidebarContent.scrollTop -= area.top + 20 - item.top;
      else if (item.bottom > area.bottom - 20) sidebarContent.scrollTop += item.bottom - area.bottom + 20;
    });
    window.addEventListener('pagehide', () => {
      try { sessionStorage.setItem('vix-sidebar-scroll', String(sidebarContent.scrollTop)); }
      catch { /* storage may be unavailable */ }
    });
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
  for (const panel of document.querySelectorAll('.code-panel')) {
    const code = panel.querySelector('pre code');
    const actions = panel.querySelector('.code-actions');
    if (!code || !actions) continue;
    const terminal = panel.classList.contains('code-panel--terminal');
    const addCopy = (label, className, content) => {
      const button = document.createElement('button');
      button.className = `code-copy ${className}`;
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-label', label);
      button.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(content());
          button.textContent = 'Copied';
          setTimeout(() => { button.textContent = label; }, 1800);
        } catch { button.textContent = 'Unavailable'; }
      });
      actions.append(button);
    };
    if (terminal && panel.dataset.hasCommands)
      addCopy('Copy commands', 'copy-commands', () =>
        [...code.querySelectorAll('.terminal-command')].map(command => command.textContent).join('\n'));
    addCopy(terminal ? 'Copy transcript' : 'Copy', 'copy-transcript', () => code.textContent);
  }
  const registry = document.querySelector('[data-status-registry]');
  if (registry) {
    const filters = {
      version: registry.querySelector('#status-version'),
      component: registry.querySelector('#status-component'),
      platform: registry.querySelector('#status-platform'),
      state: registry.querySelector('#status-state'),
      query: registry.querySelector('#status-query'),
    };
    const groups = [...registry.querySelectorAll('[data-status-group]')];
    const update = () => {
      const query = filters.query.value.trim().toLocaleLowerCase();
      let total = 0;
      for (const group of groups) {
        let count = 0;
        for (const row of group.querySelectorAll('[data-status-row]')) {
          const match = row.dataset.version === filters.version.value &&
            (!filters.component.value || row.dataset.component === filters.component.value) &&
            (!filters.platform.value || row.dataset.platforms.split(' ').includes(filters.platform.value)) &&
            (!filters.state.value || group.dataset.statusGroup === filters.state.value) &&
            (!query || row.dataset.search.includes(query));
          row.hidden = !match;
          if (match) count++;
        }
        group.querySelector('[data-status-count]').textContent = `(${count})`;
        group.querySelector('[data-status-empty]').hidden = count !== 0;
        group.querySelector('.technical-table-scroll').hidden = count === 0;
        group.querySelector('.technical-scroll-hint').hidden = count === 0;
        group.dataset.matchCount = String(count);
        total += count;
      }
      registry.querySelector('[data-status-groups]').append(...groups.toSorted((a, b) =>
        Number(b.dataset.matchCount) - Number(a.dataset.matchCount) || groups.indexOf(a) - groups.indexOf(b)));
      registry.querySelector('[data-status-total]').textContent = String(total);
    };
    for (const filter of Object.values(filters)) filter.addEventListener(filter.tagName === 'INPUT' ? 'input' : 'change', update);
    update();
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
    catch { results.innerHTML = '<li>Site search is unavailable.</li>'; return; }
    const matches = index.flatMap(page => {
      const title = page.title.toLocaleLowerCase();
      const body = page.text.toLocaleLowerCase();
      const headings = page.headings || [];
      if (!terms.every(term => `${title} ${body}`.includes(term))) return [];
      const matchedHeading = headings.find(heading => terms.every(term => heading.label.toLocaleLowerCase().includes(term)));
      const score = terms.every(term => title.includes(term)) ? 3 : matchedHeading ? 2 : 1;
      return [{ page, heading: matchedHeading, score }];
    }).sort((a, b) => b.score - a.score || a.page.title.localeCompare(b.page.title)).slice(0, 15);
    results.innerHTML = matches.length ? matches.map(({ page, heading }) => `<li><a href="${page.route}${heading ? `#${heading.id}` : ''}">${escape(page.title)}${heading ? ` · ${escape(heading.label)}` : ''}</a><small>${escape(page.description)}</small></li>`).join('') : '<li>No matching pages.</li>';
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
