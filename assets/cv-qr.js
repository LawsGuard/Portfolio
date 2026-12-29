'use strict';

(() => {
  const cards = [...document.querySelectorAll('[data-cv-qr]')];
  if (!cards.length || typeof window.qrcode !== 'function' || !/^https?:$/.test(location.protocol)) return;
  const local = /^(localhost|127(?:\.\d{1,3}){3}|\[::1\])$/i.test(location.hostname);
  try {
    for (const card of cards) {
      const target = card.querySelector('.cv-pdf-link').href;
      const code = window.qrcode(0, 'M');
      code.addData(target);
      code.make();
      const n = code.getModuleCount();
      const quiet = 4;
      const scale = 8;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = (n + quiet * 2) * scale;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', local ? 'Preview QR code for the CV PDF' : 'QR code linking to the CV PDF');
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#000';
      for (let row = 0; row < n; row++) {
        for (let col = 0; col < n; col++) {
          if (code.isDark(row, col)) ctx.fillRect((col + quiet) * scale, (row + quiet) * scale, scale, scale);
        }
      }
      const picture = card.querySelector('.cv-qr-image');
      picture.replaceChildren(canvas);
      picture.hidden = false;
      card.querySelector('.cv-qr-note').textContent = local
        ? 'Local preview only. A phone can scan the CV once the site is published.'
        : 'Scan with your phone camera to open or save the PDF.';
    }
  } catch (error) {
    console.warn('CV QR unavailable; the direct PDF link still works.', error);
    return;
  }

  const group = document.querySelector('.header-cv-share');
  const button = group.querySelector('.cv-qr-toggle');
  const panel = group.querySelector('.cv-qr-panel');
  const menu = document.querySelector('.home-menu');
  const search = document.querySelector('#portfolio-query');
  let pinned = false;
  let timer;

  function show(open) {
    clearTimeout(timer);
    panel.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Hide CV QR code' : 'Show CV QR code');
    if (open) {
      menu.open = false;
      group.dispatchEvent(new CustomEvent('cv-qr-open', {bubbles: true}));
      if (document.activeElement === search) search.blur();
      const left = Math.min(Math.max(12, group.getBoundingClientRect().left), Math.max(12, document.documentElement.clientWidth - panel.offsetWidth - 12));
      panel.style.left = `${left - group.getBoundingClientRect().left}px`;
    } else pinned = false;
  }

  button.hidden = false;
  group.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') show(true);
  });
  group.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !pinned && !panel.contains(document.activeElement)) timer = setTimeout(() => show(false), 170);
  });
  button.addEventListener('click', () => {
    if (pinned) show(false);
    else { show(true); pinned = true; }
  });
  group.addEventListener('focusout', event => {
    if (event.relatedTarget && !group.contains(event.relatedTarget)) show(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!panel.hidden && !group.contains(event.target)) show(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || panel.hidden) return;
    const move = panel.contains(document.activeElement);
    show(false);
    if (move) button.focus();
  });
  window.addEventListener('resize', () => { if (!panel.hidden) show(true); });
})();
