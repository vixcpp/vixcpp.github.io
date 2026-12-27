(() => {
  const root = document.documentElement;
  const ui = JSON.parse(document.querySelector('#ui-messages')?.textContent || '{}');
  const locale = root.lang === 'fr' ? 'fr' : 'en';
  const legacyMap = document.querySelector('#learning-legacy-map');
  if (legacyMap) {
    const chapter = new URLSearchParams(location.search).get('legacy');
    const fragments = chapter && JSON.parse(legacyMap.textContent)[chapter];
    if (fragments) {
      let oldFragment = '';
      try { oldFragment = decodeURIComponent(location.hash.slice(1)); } catch { /* invalid fragment */ }
      const id = oldFragment ? fragments[oldFragment] || chapter : chapter;
      const heading = document.getElementById(id);
      if (heading) {
        history.replaceState(history.state, '', `${location.pathname}#${id}`);
        requestAnimationFrame(() => heading.scrollIntoView({ block: 'start' }));
      }
    }
  }
  const languageSelectors = [...document.querySelectorAll('.language-selector')];
  const siteMenu = document.querySelector('.site-menu');
  siteMenu?.addEventListener('toggle', () => {
    siteMenu.querySelector('summary')?.setAttribute('aria-label', siteMenu.open ? ui.closeMenu : ui.menu);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    const openLanguage = languageSelectors.find(selector => selector.open);
    if (openLanguage) {
      openLanguage.open = false;
      openLanguage.querySelector('summary')?.focus({ preventScroll: true });
    } else if (siteMenu?.open) {
      siteMenu.open = false;
      siteMenu.querySelector('summary')?.focus({ preventScroll: true });
    }
  });
  document.addEventListener('pointerdown', event => {
    for (const selector of languageSelectors) if (!selector.contains(event.target)) selector.open = false;
    if (siteMenu?.open && !siteMenu.contains(event.target)) siteMenu.open = false;
  });
  document.querySelectorAll('.language-selector a[lang]').forEach(link => link.addEventListener('click', () => {
    const target = new URL(link.href);
    if (location.search) target.search = location.search;
    if (location.hash) target.hash = location.hash;
    link.href = target.href;
  }));
  const analyticsNotice = document.querySelector('#analytics-notice');
  const analyticsId = 'G-NBM0D6FDJR';
  const analyticsDisableKey = `ga-disable-${analyticsId}`;
  const productionHost = location.protocol === 'https:' && !location.port &&
    ['vixcpp.com', 'www.vixcpp.com'].includes(location.hostname);
  let analyticsLoaded = false;
  const loadAnalytics = () => {
    if (!productionHost) return;
    window[analyticsDisableKey] = false;
    if (analyticsLoaded) return;
    analyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', analyticsId, {
      page_title: document.title,
      page_path: location.pathname,
      page_location: `${location.origin}${location.pathname}`,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = `https://www.googletagmanager.com/gtag/js?id=${analyticsId}`;
    document.head.append(tag);
  };
  let analyticsChoice = null;
  try { analyticsChoice = localStorage.getItem('vix-analytics-consent'); }
  catch { /* browsing without storage */ }
  window[analyticsDisableKey] = !productionHost || analyticsChoice !== 'granted';
  if (analyticsChoice === 'granted') loadAnalytics();
  else if (analyticsChoice !== 'denied' && analyticsNotice) analyticsNotice.hidden = false;
  document.querySelector('#analytics-settings')?.addEventListener('click', () => {
    if (analyticsNotice) {
      analyticsNotice.hidden = false;
      analyticsNotice.querySelector('button')?.focus();
    }
  });
  document.querySelector('#analytics-allow')?.addEventListener('click', () => {
    try { localStorage.setItem('vix-analytics-consent', 'granted'); } catch { /* browsing without storage */ }
    if (analyticsNotice) analyticsNotice.hidden = true;
    loadAnalytics();
  });
  document.querySelector('#analytics-decline')?.addEventListener('click', () => {
    try { localStorage.setItem('vix-analytics-consent', 'denied'); } catch { /* browsing without storage */ }
    window[analyticsDisableKey] = true;
    if (analyticsNotice) analyticsNotice.hidden = true;
  });
  const themeButton = document.querySelector('#theme-toggle');
  const describeThemeAction = () => {
    const label = root.dataset.theme === 'light' ? ui.themeDark : ui.themeLight;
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
  const docsSearchToggle = document.querySelector('.docs-search-toggle');
  if (docsSidebar && docsToggle) {
    const sidebarContent = docsSidebar.querySelector('.sidebar-inner');
    const active = docsSidebar.querySelector('a[aria-current="page"]');
    // The generated page opens its current branch before first paint. Restoring
    // disclosure state here would move the navigation after the document loads.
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
      docsSidebar.classList.toggle('mobile-nav-collapsed', mobile.matches);
      docsToggle.setAttribute('aria-expanded', 'false');
      docsSearchToggle?.setAttribute('aria-expanded', 'false');
    };
    update();
    mobile.addEventListener('change', update);
    const toggleDocs = (focusSearch = false) => {
      if (siteMenu?.open) siteMenu.open = false;
      const collapsed = docsSidebar.classList.toggle('mobile-nav-collapsed');
      docsToggle.setAttribute('aria-expanded', String(!collapsed));
      docsSearchToggle?.setAttribute('aria-expanded', String(!collapsed));
      if (!collapsed && focusSearch) sidebarContent.querySelector('#docs-search')?.focus({ preventScroll: true });
    };
    docsToggle.addEventListener('click', () => toggleDocs());
    docsSearchToggle?.addEventListener('click', () => {
      if (docsSidebar.classList.contains('mobile-nav-collapsed')) toggleDocs(true);
      else sidebarContent.querySelector('#docs-search')?.focus({ preventScroll: true });
    });
    siteMenu?.addEventListener('toggle', () => {
      if (!siteMenu.open || !mobile.matches) return;
      docsSidebar.classList.add('mobile-nav-collapsed');
      docsToggle.setAttribute('aria-expanded', 'false');
      docsSearchToggle?.setAttribute('aria-expanded', 'false');
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && mobile.matches && !docsSidebar.classList.contains('mobile-nav-collapsed')) {
        docsSidebar.classList.add('mobile-nav-collapsed');
        docsToggle.setAttribute('aria-expanded', 'false');
        docsSearchToggle?.setAttribute('aria-expanded', 'false');
        docsToggle.focus({ preventScroll: true });
      }
    });
    docsSidebar.addEventListener('click', event => {
      if (!mobile.matches || !event.target.closest('a')) return;
      docsSidebar.classList.add('mobile-nav-collapsed');
      docsToggle.setAttribute('aria-expanded', 'false');
      docsSearchToggle?.setAttribute('aria-expanded', 'false');
    });
    docsSidebar.addEventListener('click', event => {
      const summary = event.target.closest('summary');
      const section = summary?.parentElement;
      if (!section?.classList.contains('sidebar-section')) return;
      if (section.open) section.dataset.userClosed = 'true';
      else delete section.dataset.userClosed;
    });
    const chapterLinks = [...docsSidebar.querySelectorAll('.sidebar-children a[href*="#"]')]
      .filter(link => new URL(link.href).pathname === location.pathname);
    if (chapterLinks.length) {
      const chapters = chapterLinks.map(link => ({ link, heading: document.getElementById(new URL(link.href).hash.slice(1)) }))
        .filter(chapter => chapter.heading);
      const overview = docsSidebar.querySelector('.sidebar-overview[aria-current="page"]');
      const activate = (chapter, reveal = false) => {
        for (const { link } of chapters) link.removeAttribute('aria-current');
        if (overview) {
          if (chapter) overview.removeAttribute('aria-current');
          else overview.setAttribute('aria-current', 'page');
        }
        if (!chapter) return;
        chapter.link.setAttribute('aria-current', 'location');
        for (let section = chapter.link.closest('details.sidebar-section');
          section && docsSidebar.contains(section);
          section = section.parentElement?.closest('details.sidebar-section')) {
          if (reveal) delete section.dataset.userClosed;
          if (section.dataset.userClosed !== 'true') section.open = true;
        }
        if (reveal) {
          const area = sidebarContent.getBoundingClientRect();
          const item = chapter.link.getBoundingClientRect();
          if (item.top < area.top + 16) sidebarContent.scrollTop -= area.top + 16 - item.top;
          else if (item.bottom > area.bottom - 16) sidebarContent.scrollTop += item.bottom - area.bottom + 16;
        }
      };
      const fromHash = () => {
        const id = decodeURIComponent(location.hash.slice(1));
        const chapter = chapters.find(({ heading }) => id === heading.id || id.startsWith(`${heading.id}--`));
        if (chapter) activate(chapter, true);
      };
      let scheduled = false;
      const fromScroll = () => {
        if (scheduled) return;
        scheduled = true;
        requestAnimationFrame(() => {
          scheduled = false;
          const offset = parseFloat(getComputedStyle(root).getPropertyValue('--anchor-offset')) + 40;
          const visible = chapters.filter(({ heading }) => heading.getBoundingClientRect().top <= offset).at(-1);
          activate(visible);
        });
      };
      fromHash();
      if (!location.hash) fromScroll();
      window.addEventListener('hashchange', fromHash);
      window.addEventListener('popstate', fromHash);
      window.addEventListener('scroll', fromScroll, { passive: true });
    }
  }
  const copyWithSelection = value => {
    const previousFocus = document.activeElement;
    const selection = window.getSelection();
    const previousRanges = selection ? [...Array(selection.rangeCount)].map((_, index) => selection.getRangeAt(index).cloneRange()) : [];
    const field = document.createElement('textarea');
    field.value = value;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
    document.body.append(field);
    try {
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      try {
        selection?.removeAllRanges();
        for (const range of previousRanges) selection?.addRange(range);
        previousFocus?.focus?.({ preventScroll: true });
      } catch { /* a removed selection or focus target need not affect the copy result */ }
    }
  };
  const copyText = async value => {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch { /* use selection-based copy below */ }
    }
    return copyWithSelection(value);
  };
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
      let resetTimer;
      button.addEventListener('click', async () => {
        const copied = await copyText(content());
        clearTimeout(resetTimer);
        button.textContent = copied ? ui.copied : ui.unavailable;
        button.setAttribute('aria-label', copied ? ui.copied : ui.unavailable);
        button.dataset.copyState = copied ? 'copied' : 'unavailable';
        resetTimer = setTimeout(() => {
          button.textContent = label;
          button.setAttribute('aria-label', label);
          delete button.dataset.copyState;
        }, 1800);
      });
      actions.append(button);
    };
    if (terminal && panel.dataset.hasCommands)
      addCopy(ui.copyCommands, 'copy-commands', () =>
        [...code.querySelectorAll('.terminal-command')].map(command => command.textContent).join('\n'));
    addCopy(terminal ? ui.copyTranscript : ui.copy, 'copy-transcript', () => code.textContent);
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
      const query = filters.query.value.trim().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
      let total = 0;
      for (const group of groups) {
        let count = 0;
        for (const row of group.querySelectorAll('[data-status-row]')) {
          const match = row.dataset.version === filters.version.value &&
            (!filters.component.value || row.dataset.component === filters.component.value) &&
            (!filters.platform.value || row.dataset.platforms.split(' ').includes(filters.platform.value)) &&
            (!filters.state.value || group.dataset.statusGroup === filters.state.value) &&
            (!query || row.dataset.search.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase().includes(query));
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
  const normalized = text => String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase();
  const search = async () => {
    const terms = normalized(input.value).trim().split(/\s+/).filter(Boolean);
    if (!terms.length) { results.innerHTML = ''; return; }
    indexPromise ||= fetch(locale === 'fr' ? '/fr/search-index.json' : '/search-index.json').then(response => {
      if (!response.ok) throw new Error('Search index unavailable');
      return response.json();
    });
    let index;
    try { index = await indexPromise; }
    catch { results.innerHTML = `<li>${escape(ui.searchUnavailable)}</li>`; return; }
    const matches = index.flatMap(page => {
      const title = normalized(page.title);
      const body = normalized(page.text);
      const headings = page.headings || [];
      const sections = page.sections || [];
      const labelMatch = sections.find(section => terms.every(term => normalized(section.label).includes(term)));
      const titledMatch = labelMatch || sections.find(section =>
        terms.every(term => normalized(`${page.title} ${section.label}`).includes(term)));
      const section = titledMatch || sections.find(section =>
        terms.every(term => normalized(`${section.label} ${section.text}`).includes(term)));
      if (section) return [{ page, heading: section, score: labelMatch ? 4 : titledMatch ? 3 : 2 }];
      if (!terms.every(term => `${title} ${body}`.includes(term))) return [];
      const matchedHeading = headings.find(heading => terms.every(term => normalized(heading.label).includes(term)));
      const score = terms.every(term => title.includes(term)) ? 3 : matchedHeading ? 2 : 1;
      return [{ page, heading: matchedHeading, score }];
    }).sort((a, b) => b.score - a.score || a.page.title.localeCompare(b.page.title)).slice(0, 15);
    results.innerHTML = matches.length ? matches.map(({ page, heading }) => `<li><a href="${page.route}${heading ? `#${heading.id}` : ''}">${escape(page.title)}${heading ? ` · ${escape(heading.label)}` : ''}</a><small>${escape(page.description)}</small></li>`).join('') : `<li>${escape(ui.searchEmpty)}</li>`;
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
