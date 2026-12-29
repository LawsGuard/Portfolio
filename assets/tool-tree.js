'use strict';

(() => {
  const box = document.querySelector('[data-toolbox]');
  if (!box) return;
  const intro = box.querySelector('.tool-intro');
  const panels = [...box.querySelectorAll('.tool-detail')];
  const links = [...box.querySelectorAll('a[data-tool]')];
  const wires = [...box.querySelectorAll('.tool-connector')];
  const directory = box.querySelector('.tool-directory');
  const readHash = () => panels.find(p => `#${p.id}` === location.hash);

  function show(panel, moveFocus = false) {
    intro.hidden = Boolean(panel);
    for (const candidate of panels) candidate.hidden = candidate !== panel;
    for (const link of links) {
      const active = panel?.id === `tool-${link.dataset.tool}`;
      link.classList.toggle('is-selected', active);
      if (active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    for (const wire of wires) {
      wire.classList.toggle('is-lit', Boolean(panel && (wire.dataset.branch === panel.dataset.branch || `tool-${wire.dataset.tool}` === panel.id)));
    }
    if (panel && moveFocus) {
      panel.focus({preventScroll:true});
      panel.scrollIntoView({block:'nearest', behavior:'instant'});
    }
  }

  // The directory remains expanded without JavaScript and on narrow screens.
  if (matchMedia('(min-width: 971px)').matches && location.hash !== '#tool-directory') directory.open = false;
  const compact = matchMedia('(max-width: 970px)');
  compact.addEventListener('change', event => { if (event.matches) directory.open = true; });
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button > 0) return;
      const panel = document.getElementById(`tool-${link.dataset.tool}`);
      if (!panel) return;
      event.preventDefault();
      if (location.hash !== `#${panel.id}`) history.pushState(null, '', `#${panel.id}`);
      show(panel, true);
    });
  }
  const initial = readHash();
  show(initial);
  if (initial) requestAnimationFrame(() => show(initial, true));
  window.addEventListener('hashchange', () => show(readHash(), true));
})();
