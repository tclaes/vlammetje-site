/* Definitieve site: instellingen toepassen en het huisje dat meespeelt met de vlammetjes. */
(() => {
  'use strict';
  const C = window.VLAMMETJE_CONFIG || {};
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const tekst = (v) => String(v ?? '').trim();
  const httpsGeldig = (v) => { try { return new URL(tekst(v)).protocol === 'https:'; } catch { return false; } };

  function maak(tag, attrs = {}, ...kinderen) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    el.append(...kinderen);
    return el;
  }

  // ---------- Instellingen ----------
  if (tekst(C.materiaal)) $('[data-materiaal]').textContent = tekst(C.materiaal);
  if (tekst(C.formaat)) $('[data-formaat]').textContent = tekst(C.formaat);

  if (tekst(C.makers)) {
    const el = $('[data-makers]');
    el.textContent = `Een actie van ${tekst(C.makers)}.`;
    el.hidden = false;
  }
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tekst(C.contactEmail))) {
    const mail = tekst(C.contactEmail);
    $$('[data-contact]').forEach((el) => {
      el.querySelector('a').href = `mailto:${mail}`;
      el.querySelector('a').textContent = mail;
      el.hidden = false;
    });
  }

  // Naam en logo van De Warmste Week als officieel label: alleen na registratie
  if (httpsGeldig(C.dwwActieUrl)) {
    const blok = $('[data-dww]');
    const link = maak('a', { href: tekst(C.dwwActieUrl), rel: 'noopener' });
    if (tekst(C.dwwLogo)) link.append(maak('img', { src: tekst(C.dwwLogo), alt: 'De Warmste Week' }));
    else console.warn('dwwActieUrl is ingevuld, maar dwwLogo ontbreekt: alleen de link wordt getoond.');
    link.append(maak('span', {}, 'Bekijk onze actie bij De Warmste Week'));
    blok.append(link);
    blok.hidden = false;
  }

  // ---------- Het huisje reageert op de knuffel ----------
  const rustig = matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';
  let knuffels = 0;
  document.addEventListener('vlammetje:knuffel', (e) => {
    const podium = e.target.closest('.huis-podium');
    if (!podium) return;
    podium.classList.remove('knuffel');
    void podium.offsetWidth;
    podium.classList.add('knuffel');
    setTimeout(() => podium.classList.remove('knuffel'), 950);

    const hint = $('.krabbel.k1', podium);
    if (hint) hint.firstChild.textContent = ['nog eens! ♥ ', 'hihi, dat kriebelt ', 'warm hè? ♥ '][knuffels++ % 3];

    if (rustig.matches) return;
    const rook = $('.rook', podium);
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const h = document.createElementNS(NS, 'path');
        h.setAttribute('class', 'rook-hart');
        h.setAttribute('d', 'M320 34 c-8 -7 -12 -13 -7 -17 c3 -2 6 0 7 3 c1 -3 4 -5 7 -3 c5 4 1 10 -7 17 z');
        h.style.setProperty('--dx', `${(Math.random() - 0.3) * 70}px`);
        h.style.setProperty('--r', `${(Math.random() - 0.5) * 50}deg`);
        rook.append(h);
        h.addEventListener('animationend', () => h.remove());
      }, 180 + i * 160);
    }
  });

  // ---------- Zuinig bewegen: pauzeren buiten beeld, filters uit op lichte toestellen ----------
  const licht = (navigator.deviceMemory && navigator.deviceMemory <= 2) || navigator.connection?.saveData;
  document.documentElement.classList.toggle('zuinig', Boolean(licht));

  const hero = $('.hero');
  let heroInBeeld = true;
  function zetBeweging() {
    const stil = rustig.matches || document.hidden || !heroInBeeld;
    hero.classList.toggle('rust', stil);
    $$('svg').filter((s) => s.querySelector('animate'))
      .forEach((s) => (stil || licht ? s.pauseAnimations() : s.unpauseAnimations()));
  }
  new IntersectionObserver(([i]) => { heroInBeeld = i.isIntersecting; zetBeweging(); }).observe(hero);
  document.addEventListener('visibilitychange', zetBeweging);
  rustig.addEventListener('change', zetBeweging);
  zetBeweging();
})();
