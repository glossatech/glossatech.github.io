'use strict';

const bar = document.querySelector('.bar');
const menuButton = document.getElementById('menu');

function toggleMenu(open) {
  bar.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', event => {
  const open = !bar.classList.contains('open');
  toggleMenu(open);
  if (open && event.detail === 0) document.querySelector('#nav a').focus();
});
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && bar.classList.contains('open')) {
    toggleMenu(false);
    menuButton.focus();
  }
});

const picker = document.querySelector('.languages');
const languages = picker.querySelectorAll('a');
document.addEventListener('click', event => {
  if (!picker.contains(event.target)) picker.open = false;
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && picker.open) {
    picker.open = false;
    picker.querySelector('summary').focus();
  }
});
document.addEventListener('focusin', event => {
  if (!picker.contains(event.target)) picker.open = false;
  if (!event.target.closest('#nav, #menu')) toggleMenu(false);
});
const phones = document.getElementById('phones');

function matchSection() {
  const hash = location.hash;
  languages.forEach(link => { link.hash = hash && document.getElementById(hash.slice(1)) ? hash : ''; });
}
matchSection();
window.addEventListener('hashchange', matchSection);

if (phones) {
  const screens = phones.querySelectorAll('.screen');
  const views = [...document.querySelectorAll('#choices button')];
  const modes = [...document.querySelectorAll('.modes button')];
  const explain = document.getElementById('explain');
  const params = new URLSearchParams(location.search);
  let active = views.find(view => view.dataset.view === params.get('view')) || views[0];
  let dark = params.get('theme') === 'dark';

  function show() {
    phones.classList.toggle('dark', dark);
    screens.forEach(screen => {
      const crop = screen.querySelector('.crop') || screen;
      const bounds = crop.getAttribute('viewBox').split(' ');
      bounds[0] = dark ? crop.dataset.dark : crop.dataset.light;
      crop.setAttribute('viewBox', bounds.join(' '));
      screen.classList.toggle('selected', screen.dataset.view === active.dataset.view);
    });
    views.forEach(view => view.setAttribute('aria-pressed', String(view === active)));
    modes.forEach((mode, i) => mode.setAttribute('aria-pressed', String(i === Number(dark))));
    phones.setAttribute('aria-label', active.textContent + ' · ' + modes[Number(dark)].textContent);
    explain.textContent = active.dataset.description;

    // Retain only the public preview settings when changing languages.
    const next = new URLSearchParams();
    if (active !== views[0]) next.set('view', active.dataset.view);
    if (dark) next.set('theme', 'dark');
    languages.forEach(link => { link.search = next.toString(); });
  }

  views.forEach(view => view.addEventListener('click', () => { active = view; show(); }));
  modes.forEach((mode, i) => mode.addEventListener('click', () => { dark = Boolean(i); show(); }));
  show();
}
