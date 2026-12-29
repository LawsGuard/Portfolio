'use strict';

(() => {
  const header = document.querySelector('.discovery-header');
  if (!header) return;
  const menu = header.querySelector('.home-menu');
  const menuButton = menu.querySelector('summary');
  const search = header.querySelector('.portfolio-search');
  const box = search.querySelector('input');
  const panel = search.querySelector('.portfolio-search-panel');
  const list = panel.querySelector('[role=listbox]');
  const heading = panel.querySelector('#portfolio-result-heading');
  const empty = panel.querySelector('.portfolio-search-empty');
  const status = search.querySelector('[role=status]');
  const {records, suggested} = JSON.parse(header.querySelector('#portfolio-search-data').textContent);
  const normalize = text => text.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}+#]+/gu, ' ').trim();
  const indexed = records.map(record => {
    const title = normalize(record.title);
    return { ...record, normalizedTitle: title, text: normalize(`${record.title} ${record.kind} ${record.summary} ${record.keywords}`) };
  });
  const startingResults = suggested.map(href => indexed.find(record => record.href === href)).filter(Boolean);
  let shown = [];
  let active = -1;

  function close() {
    panel.hidden = true;
    box.setAttribute('aria-expanded', 'false');
    box.removeAttribute('aria-activedescendant');
    status.textContent = '';
    active = -1;
  }

  function highlight(i) {
    active = i;
    for (const [j, option] of [...list.children].entries()) option.setAttribute('aria-selected', String(j === i));
    const option = list.children[i];
    if (option) {
      box.setAttribute('aria-activedescendant', option.id);
      if (option.offsetTop < panel.scrollTop) panel.scrollTop = option.offsetTop;
      if (option.offsetTop + option.offsetHeight > panel.scrollTop + panel.clientHeight) panel.scrollTop = option.offsetTop + option.offsetHeight - panel.clientHeight;
    } else box.removeAttribute('aria-activedescendant');
  }

  function render() {
    const raw = box.value.trim();
    const q = normalize(raw);
    const words = q ? q.split(' ') : [];
    const rank = item => item.normalizedTitle === q ? 0 : item.normalizedTitle.startsWith(q) ? 1 : words.every(w => item.normalizedTitle.includes(w)) ? 2 : 3;
    shown = raw ? (words.length ? indexed.filter(item => words.every(w => item.text.includes(w))).sort((a,b) => rank(a) - rank(b)).slice(0,8) : []) : startingResults;
    heading.textContent = raw ? 'Search results' : 'Suggested searches';
    list.replaceChildren(...shown.map((item, i) => {
      const option = document.createElement('li');
      option.id = `portfolio-option-${i}`;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      const anchor = document.createElement('a');
      anchor.href = search.dataset.prefix + item.href;
      anchor.tabIndex = -1;
      const name = document.createElement('span'); name.className = 'result-name'; name.textContent = item.title;
      const kind = document.createElement('span'); kind.className = 'result-kind'; kind.textContent = item.kind;
      anchor.append(name, kind);
      if (item.summary) {
        const note = document.createElement('span'); note.className = 'result-note'; note.textContent = item.summary;
        anchor.append(note);
      }
      anchor.addEventListener('click', () => close());
      option.append(anchor);
      return option;
    }));
    empty.hidden = shown.length > 0;
    panel.hidden = false;
    panel.scrollTop = 0;
    box.setAttribute('aria-expanded', 'true');
    status.textContent = shown.length ? `${shown.length} ${raw ? 'search results' : 'suggested searches'} available.` : 'No results.';
    highlight(-1);
  }
  search.hidden = false;
  header.addEventListener('cv-qr-open', close);
  box.addEventListener('focus', () => { menu.open = false; render(); });
  box.addEventListener('click', () => { if (panel.hidden) render(); });
  box.addEventListener('input', render);
  box.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) { event.preventDefault(); close(); return; }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (panel.hidden) render();
      if (shown.length) highlight(event.key === 'ArrowDown' ? (active + 1) % shown.length : (active < 1 ? shown.length - 1 : active - 1));
    }
    if (event.key === 'Enter' && !panel.hidden && shown.length) {
      event.preventDefault();
      list.children[Math.max(active,0)].querySelector('a').click();
    }
  });
  search.addEventListener('focusout', event => { if (event.relatedTarget && !search.contains(event.relatedTarget)) close(); });
  search.addEventListener('focusin', event => { if (event.target !== box) menu.open = false; });
  menu.addEventListener('toggle', () => { if (menu.open) close(); });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('pointerdown', event => {
    if (!search.contains(event.target)) close();
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) { menu.open = false; menuButton.focus(); }
  });

  // Keep the header in flow so hiding it never changes the scroll position.
  let height = 0;
  function measureHeader() {
    height = header.offsetHeight;
    document.documentElement.style.setProperty('--discovery-height', `${height}px`);
  }
  measureHeader();
  new ResizeObserver(measureHeader).observe(header);

  const position = () => Math.max(0, Math.min(window.scrollY, (document.scrollingElement?.scrollHeight ?? 0) - window.innerHeight));
  let previousY = position();
  let downTravel = 0;
  let frame = 0;
  window.addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const y = position();
      const delta = y - previousY;
      previousY = y;
      if (y <= height || delta < 0) {
        downTravel = 0;
        header.classList.remove('is-scroll-hidden');
      } else if (menu.open || !panel.hidden || header.querySelector(':focus-visible,.cv-qr-panel:not([hidden])')) {
        downTravel = 0;
        header.classList.remove('is-scroll-hidden');
      } else if (delta > 0) {
        downTravel += delta;
        if (downTravel >= 10) header.classList.add('is-scroll-hidden');
      }
    });
  }, { passive: true });
})();
