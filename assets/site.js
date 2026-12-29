'use strict';

const tools = document.querySelector('.project-tools');
if (tools) {
  const rows = [...document.querySelectorAll('.archive-row')];
  const filters = [...tools.querySelectorAll('[data-filter]')];
  const search = tools.querySelector('input[type="search"]');
  const result = document.querySelector('.result-count');
  const empty = document.querySelector('.empty');
  const searchable = (text) => text.toLocaleLowerCase('en').normalize('NFKD').replace(/\p{M}/gu, '').replace(/[–—]/g, '-');
  const entries = rows.map((row) => ({ row, text: searchable(`${row.textContent} ${row.dataset.keywords}`), areas: row.dataset.areas.split('|') }));
  let active = '';
  function apply() {
    const words = searchable(search.value.trim()).split(/\s+/).filter(Boolean);
    let visible = 0;
    for (const {row, text, areas} of entries) {
      row.hidden = !( (!active || areas.includes(active)) && words.every((word) => text.includes(word)) );
      if (!row.hidden) visible += 1;
    }
    result.textContent = `${visible} of ${rows.length} projects`;
    empty.hidden = visible !== 0;
  }
  filters.forEach((button) => button.addEventListener('click', () => {
    active = button.dataset.filter;
    filters.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
    apply();
  }));
  search.addEventListener('input', apply);
  empty.querySelector('button').addEventListener('click', () => {
    search.value = '';
    filters[0].click();
    search.focus();
  });
  tools.hidden = false;
  apply();
}

const printButton = document.querySelector('[data-print]');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}
