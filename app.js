'use strict';

const copyrightYear = document.querySelector('[data-copyright-year]');
if (copyrightYear) copyrightYear.textContent = String(new Date().getFullYear());

// The website palette is independent of the app preview inside #phones.
const root = document.documentElement;
const siteThemeKey = 'glossa-site-theme';
const siteTheme = document.createElement('button');
siteTheme.type = 'button';
siteTheme.className = 'site-theme';
siteTheme.innerHTML = `
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path class="moon" d="M20.9 13.2A9 9 0 0 1 10.8 3.1a9 9 0 1 0 10.1 10.1Z"/>
    <g class="sun">
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>
    </g>
  </svg>`;
const themeLabels = {
  en: { dark: 'Switch to dark mode', light: 'Switch to light mode' },
  id: { dark: 'Aktifkan mode gelap', light: 'Aktifkan mode terang' },
  ar: { dark: 'تفعيل الوضع الداكن', light: 'تفعيل الوضع الفاتح' }
};

function setSiteTheme(dark) {
  root.classList.toggle('night', dark);
  const labels = themeLabels[root.lang] || themeLabels.en;
  siteTheme.title = dark ? labels.light : labels.dark;
  siteTheme.setAttribute('aria-label', siteTheme.title);
  document.querySelector('meta[name="theme-color"]').content =
    getComputedStyle(root).getPropertyValue('--paper').trim();
}

setSiteTheme(root.classList.contains('night'));
document.querySelector('header').after(siteTheme);
siteTheme.addEventListener('click', () => {
  const dark = !root.classList.contains('night');
  setSiteTheme(dark);
  try { localStorage.setItem(siteThemeKey, dark ? 'dark' : 'light'); }
  catch { /* The button also works when storage is unavailable. */ }
});
window.addEventListener('storage', event => {
  if (event.key === siteThemeKey || event.key === null) setSiteTheme(event.newValue === 'dark');
});
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    try { setSiteTheme(localStorage.getItem(siteThemeKey) === 'dark'); } catch {}
  }
});

// Leave the theme switch in its corner unless it would obscure a hero card or store badge.
const hero = document.querySelector('.hero');
if (hero) {
  const cards = hero.querySelectorAll('.study-slip, .store-marks');
  let lift = 0;

  function clearStudyCards() {
    const button = siteTheme.getBoundingClientRect();
    const bottom = button.bottom + lift;
    const gap = 10;
    let offset = 0;
    for (const card of cards) {
      const bounds = card.getBoundingClientRect();
      if (bounds.right <= button.left || bounds.left >= button.right) continue;
      if (bounds.top < bottom + gap && bounds.bottom > bottom - button.height - gap) {
        offset = Math.max(offset, Math.ceil(bottom + gap - bounds.top));
      }
    }
    if (lift === offset) return;
    lift = offset;
    siteTheme.style.transform = lift ? 'translateY(-' + lift + 'px)' : '';
  }

  clearStudyCards();
  window.addEventListener('resize', clearStudyCards);
  window.addEventListener('pageshow', clearStudyCards);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) window.addEventListener('scroll', clearStudyCards, { passive: true });
      else window.removeEventListener('scroll', clearStudyCards);
      clearStudyCards();
    });
    observer.observe(hero);
  } else {
    window.addEventListener('scroll', clearStudyCards, { passive: true });
  }
}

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

// Clone the selected view at reading size, including its own app theme.
const detail = document.getElementById('phone-detail');
if (detail && typeof detail.showModal === 'function') {
  const heroLabel = detail.getAttribute('aria-label');
  for (const trigger of document.querySelectorAll('[aria-controls="phone-detail"]')) {
    trigger.addEventListener('click', () => {
      detail.setAttribute('aria-label', trigger.dataset.screenLabel || heroLabel);
      detail.append(trigger.querySelector('.device').cloneNode(true));
      detail.showModal();
    });
  }
  detail.addEventListener('click', () => detail.close());
  detail.addEventListener('close', () => detail.querySelector('.device')?.remove());
}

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
  const screen = phones.querySelector('.device');
  const views = [...document.querySelectorAll('#choices button')];
  const modes = [...document.querySelectorAll('.modes button')];
  const explain = document.getElementById('explain');
  const params = new URLSearchParams(location.search);
  let active = views.find(view => view.dataset.view === params.get('view')) || views[0];
  let theme = modes.find(mode => mode.dataset.theme === params.get('theme')) || modes[0];

  // Keep the previous palette over the new one so even the page ink fades with the paper.
  function show() {
    const nextTheme = theme.dataset.theme;
    const changed = screen.dataset.theme && screen.dataset.theme !== nextTheme;
    phones.querySelector('.outgoing')?.remove();
    if (changed && screen.animate && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      const previous = screen.cloneNode(true);
      previous.classList.add('outgoing');
      phones.append(previous);
      const fade = previous.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 300, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'
      });
      fade.onfinish = fade.oncancel = () => previous.remove();
    }
    screen.dataset.theme = nextTheme;
    screen.querySelector('.screen').setAttribute('href', '#' + active.dataset.view + '-view');
    views.forEach(view => view.setAttribute('aria-pressed', String(view === active)));
    modes.forEach(mode => mode.setAttribute('aria-pressed', String(mode === theme)));
    phones.dataset.screenLabel = active.textContent.trim() + ' · ' + theme.textContent.trim();
    phones.setAttribute('aria-label', phones.title + ' — ' + phones.dataset.screenLabel);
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
