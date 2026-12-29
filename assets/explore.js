'use strict';

(() => {
  const layout = document.querySelector('.skills-layout');
  if (layout) {
    const nodes = [...layout.querySelectorAll('.skill-node')];
    const panels = [...layout.querySelectorAll('.skill-panel')];
    const inspector = layout.querySelector('.skills-inspector');
    const chart = layout.querySelector('.skills-chart');
    const center = layout.querySelector('.skill-center');
    const reset = layout.querySelector('.skill-reset');
    function select(group, skill = '') {
      layout.classList.toggle('has-selection', Boolean(group));
      inspector.hidden = !group;
      reset.hidden = !group;
      if (!group && location.hash.startsWith('#evidence-')) history.replaceState(null, '', '#skills');
      for (const n of nodes) {
        const belongs = n.dataset.group === group;
        n.classList.toggle('is-dim', Boolean(group && n.dataset.group && !belongs));
        if (n.classList.contains('skill-center')) continue;
        const active = belongs && Boolean(group) && (n.dataset.skill ? n.dataset.skill === skill : !skill);
        n.setAttribute('aria-pressed', String(active));
      }
      for (const p of panels) {
        p.hidden = p.dataset.panel !== group;
        for (const row of p.querySelectorAll('.skill-evidence')) {
          const active = row.dataset.evidence === skill;
          row.classList.toggle('is-selected', active);
          row.hidden = Boolean(skill && !active);
        }
      }
    }
    function activate(group, skill) {
      const wasSelected = layout.classList.contains('has-selection');
      layout.classList.add('is-slide-animated');
      select(group, skill);
      if (group && matchMedia('(max-width: 700px)').matches) {
        inspector.scrollIntoView({block:'start', behavior:'instant'});
      } else if (wasSelected !== Boolean(group) && chart.getBoundingClientRect().top < 0) {
        chart.scrollIntoView({block:'start', behavior:'instant'});
      }
    }
    for (const node of nodes) {
      const choose = () => activate(node.dataset.group, node.dataset.skill || '');
      node.addEventListener('click', choose);
      node.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault(); choose();
        }
      });
    }
    reset.addEventListener('click', () => {
      activate('');
      center.focus({preventScroll:true});
    });
    for (const anchor of layout.querySelectorAll('.skill-project-links a[href^="#"]')) {
      anchor.addEventListener('click', () => {
        // A previous search must not hide the destination of a skill evidence link.
        const search = document.querySelector('.project-tools input[type="search"]');
        const all = document.querySelector('[data-filter=""]');
        if (search && all) { search.value = ''; all.click(); }
      });
    }
    function openLinkedSkill() {
      const match = /^#evidence-([\w-]+)$/.exec(location.hash);
      const node = match && nodes.find(n => n.dataset.skill === match[1]);
      if (!node) return false;
      layout.classList.remove('is-slide-animated');
      select(node.dataset.group, node.dataset.skill);
      const evidence = document.getElementById(`evidence-${match[1]}`);
      if (evidence) requestAnimationFrame(() => {
        evidence.focus({ preventScroll: true });
        evidence.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      });
      return true;
    }
    layout.classList.add('is-interactive');
    if (!openLinkedSkill()) select('');
    window.addEventListener('hashchange', openLinkedSkill);
  }

  const form = document.querySelector('#message-form');
  if (form) {
    const panel = form.querySelector('.draft-panel');
    const draft = form.querySelector('#draft');
    const status = form.querySelector('.form-status');
    form.hidden = false;
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const name = form.elements.sender.value.trim();
      const email = form.elements.reply.value.trim();
      const message = form.elements.message.value.trim();
      if (!name || !message) { form.elements[!name ? 'sender' : 'message'].focus(); return; }
      draft.value = `Hi Anshul,\n\n${message}\n\nRegards,\n${name}\n${email}`;
      panel.hidden = false;
      status.textContent = 'Draft ready. Copy it and paste it into LinkedIn. Nothing has been sent.';
      draft.focus();
    });
    form.querySelector('[data-copy]').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(draft.value);
        status.textContent = 'Copied. Open LinkedIn and paste your message.';
      } catch {
        draft.focus(); draft.select();
        status.textContent = 'Message selected. Press Ctrl+C (or Copy) to copy it.';
      }
    });
    for (const input of [form.elements.sender, form.elements.reply, form.elements.message]) {
      input.addEventListener('input', () => { panel.hidden = true; status.textContent = ''; draft.value = ''; });
    }
  }
  const clock = document.querySelector('#padova-time');
  if (clock) {
    const formatter = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Rome', hour:'2-digit', minute:'2-digit', hour12:false, timeZoneName:'short'});
    const tick = () => { const now = new Date(); clock.dateTime = now.toISOString(); clock.textContent = formatter.format(now); };
    tick(); setInterval(tick, 15000);
  }
})();
