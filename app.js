'use strict';

const bar = document.querySelector('.bar');
const menuButton = document.getElementById('menu');

function toggleMenu(open) {
  bar.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}
menuButton.addEventListener('click', () => toggleMenu(!bar.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && bar.classList.contains('open')) {
    toggleMenu(false);
    menuButton.focus();
  }
});

const phones = document.getElementById('phones');
if (phones) {
  const screens = [...phones.querySelectorAll('.screen')];
  const views = [...document.querySelectorAll('#choices button')];
  const modes = [...document.querySelectorAll('.modes button')];
  const explain = document.getElementById('explain');
  let active = 0;
  let dark = false;

  function show() {
    screens.forEach((screen, index) => {
      const bounds = screen.getAttribute('viewBox').split(' ');
      bounds[0] = dark ? screen.dataset.dark : screen.dataset.light;
      screen.setAttribute('viewBox', bounds.join(' '));
      screen.classList.toggle('selected', active === index);
    });
    views.forEach((view, i) => view.setAttribute('aria-pressed', String(i === active)));
    modes.forEach((mode, i) => mode.setAttribute('aria-pressed', String(i === Number(dark))));
    phones.setAttribute('aria-label', views[active].textContent + ' · ' + modes[Number(dark)].textContent);
    explain.textContent = views[active].dataset.description;
  }
  views.forEach((view, i) => view.addEventListener('click', () => { active = i; show(); }));
  modes.forEach((mode, i) => mode.addEventListener('click', () => { dark = Boolean(i); show(); }));
  show();
}

const language = document.querySelector('.language');
function matchSection() {
  const hash = location.hash;
  language.hash = hash && document.getElementById(hash.slice(1)) ? hash : '';
}
matchSection();
window.addEventListener('hashchange', matchSection);
