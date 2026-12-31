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

// Keep the original link as a fallback. Create the player only after a click.
const trailer = document.getElementById('trailer');
if (trailer && typeof trailer.showModal === 'function') {
  const watch = document.querySelector('.see');
  watch.addEventListener('click', event => {
    event.preventDefault();
    trailer.showModal();
    const player = document.createElement('iframe');
    player.title = trailer.getAttribute('aria-label');
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    const id = new URL(watch.href).pathname.slice(1);
    player.src = 'https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=1&playsinline=1&rel=0&hl=' + document.documentElement.lang;
    trailer.append(player);
  });
  trailer.addEventListener('click', event => {
    if (event.target === trailer) trailer.close();
  });
  trailer.addEventListener('close', () => trailer.querySelector('iframe')?.remove());
}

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
  let theme = modes.find(mode => mode.dataset.theme === params.get('theme')) || modes[0];

  function show() {
    phones.dataset.theme = theme.dataset.theme;
    screens.forEach(screen => {
      const crop = screen.querySelector('.crop') || screen;
      const bounds = crop.getAttribute('viewBox').split(' ');
      bounds[0] = theme.dataset.theme === 'dark' ? crop.dataset.dark : crop.dataset.light;
      crop.setAttribute('viewBox', bounds.join(' '));
      screen.classList.toggle('selected', screen.dataset.view === active.dataset.view);
    });
    views.forEach(view => view.setAttribute('aria-pressed', String(view === active)));
    modes.forEach(mode => mode.setAttribute('aria-pressed', String(mode === theme)));
    phones.setAttribute('aria-label', active.textContent + ' · ' + theme.textContent);
    explain.textContent = active.dataset.description;

    // Retain only the public preview settings when changing languages.
    const next = new URLSearchParams();
    if (active !== views[0]) next.set('view', active.dataset.view);
    if (theme.dataset.theme !== 'light') next.set('theme', theme.dataset.theme);
    languages.forEach(link => { link.search = next.toString(); });
  }

  views.forEach(view => view.addEventListener('click', () => { active = view; show(); }));
  modes.forEach(mode => mode.addEventListener('click', () => { theme = mode; show(); }));
  show();
}
