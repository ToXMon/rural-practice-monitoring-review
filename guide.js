(() => {
  'use strict';
  const root = document.documentElement;
  const size = document.getElementById('size');
  const expand = document.getElementById('expand');
  const print = document.getElementById('print');
  const copy = document.getElementById('copy');
  const status = document.getElementById('status');
  const notes = [...document.querySelectorAll('details')];
  document.querySelectorAll('a[href="#top"]').forEach(link => link.setAttribute('href', '#contents'));
  document.querySelector('.contents').id = 'contents';
  function applySize(large) {
    root.classList.toggle('large', large);
    size.setAttribute('aria-pressed', String(large));
    size.textContent = large ? 'Standard text' : 'Larger text';
  }
  try { applySize(localStorage.getItem('physician-guide-large') === 'true'); } catch (_) {}
  [size, expand, print, copy].forEach(button => { button.hidden = false; });
  size.addEventListener('click', () => {
    const large = !root.classList.contains('large');
    applySize(large);
    try { localStorage.setItem('physician-guide-large', String(large)); } catch (_) {}
    status.textContent = large ? 'Larger reading text is on.' : 'Standard reading text is on.';
  });
  function syncExpand() {
    const all = notes.every(note => note.open);
    expand.setAttribute('aria-pressed', String(all));
    expand.textContent = all ? 'Close all deeper notes' : 'Open all deeper notes';
  }
  notes.forEach(note => note.addEventListener('toggle', syncExpand));
  expand.addEventListener('click', () => {
    const open = !notes.every(note => note.open);
    notes.forEach(note => { note.open = open; });
    syncExpand();
    status.textContent = open ? 'All deeper notes are open.' : 'Deeper notes are closed.';
  });
  let beforePrint = null;
  window.addEventListener('beforeprint', () => {
    if (beforePrint === null) beforePrint = notes.map(note => note.open);
    notes.forEach(note => { note.open = true; });
  });
  window.addEventListener('afterprint', () => {
    if (beforePrint) notes.forEach((note, index) => { note.open = beforePrint[index]; });
    beforePrint = null;
    syncExpand();
  });
  print.addEventListener('click', () => window.print());
  copy.addEventListener('click', async () => {
    const questions = [...document.querySelectorAll('.question-list li')]
      .map((item, index) => `${index + 1}. ${item.innerText.trim()}`).join('\n\n');
    try {
      await navigator.clipboard.writeText(questions);
      status.textContent = 'Seven questions copied.';
      copy.textContent = 'Questions copied';
      setTimeout(() => { copy.textContent = 'Copy these questions'; }, 2500);
    } catch (_) {
      status.textContent = 'Copy is unavailable. Select the questions to copy, or use Print / save PDF.';
      document.getElementById('questions').scrollIntoView();
    }
  });
})();
