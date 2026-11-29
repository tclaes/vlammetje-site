/* Vlammetje: brengt elk element met [data-vlammetje] tot leven.
   Opbouw wordt door dit script aangemaakt; in de HTML volstaat:
   <button class="vlammetje" data-vlammetje data-src="../assets/img/vlammetje-800.webp"></button> */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ALT = 'Vlammetje, een geel-oranje vlammetje dat zichzelf een knuffel geeft. Klik voor een warme knuffel.';

  // Eén gedeeld SVG-filter voor het flakkeren van de vlamtoppen
  function filterToevoegen() {
    if (document.getElementById('vl-flakker')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.innerHTML = `
      <filter id="vl-flakker" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.018 0.045" numOctaves="2" seed="3" result="ruis">
          <animate attributeName="baseFrequency" dur="1.6s" repeatCount="indefinite" calcMode="discrete"
                   values="0.018 0.045;0.019 0.049;0.021 0.055;0.022 0.06;0.019 0.056;0.016 0.05;0.016 0.047;0.017 0.045"/>
        </feTurbulence>
        <feDisplacementMap in="SourceGraphic" in2="ruis" scale="9" xChannelSelector="R" yChannelSelector="G"/>
      </filter>`;
    document.body.prepend(svg);
  }

  function opbouwen(el) {
    const src = el.dataset.src || 'assets/img/vlammetje-800.webp';
    const srcset = el.dataset.srcset || '';
    const sizes = el.dataset.sizes || '(max-width: 600px) 60vw, 260px';
    el.setAttribute('aria-label', el.dataset.label || ALT);
    if (el.tagName !== 'BUTTON') { el.setAttribute('role', 'button'); el.tabIndex = 0; }
    el.innerHTML = `
      <span class="vl-gloed" aria-hidden="true"></span>
      <span class="vl-figuur" aria-hidden="true">
        <img class="vl-basis" src="${src}" ${srcset ? `srcset="${srcset}"` : ''} sizes="${sizes}" alt="" decoding="async">
        <img class="vl-toppen" src="${src}" ${srcset ? `srcset="${srcset}"` : ''} sizes="${sizes}" alt="" decoding="async">
        <span class="vl-ooglid"></span>
      </span>
      <span class="vl-vonken" aria-hidden="true"></span>`;
  }

  function vonk(el, opties = {}) {
    const laag = el.querySelector('.vl-vonken');
    const v = document.createElement('span');
    v.className = 'vl-vonk';
    v.style.setProperty('--x', `${opties.x ?? 30 + Math.random() * 40}%`);
    v.style.setProperty('--y', `${opties.y ?? 55 + Math.random() * 25}%`);
    v.style.setProperty('--s', `${3 + Math.random() * 6}px`);
    v.style.setProperty('--dx', `${(Math.random() - .5) * 80}px`);
    v.style.setProperty('--d', `${2 + Math.random() * 1.8}s`);
    laag.append(v);
    v.addEventListener('animationend', () => v.remove());
  }

  function hartje(el) {
    const laag = el.querySelector('.vl-vonken');
    const h = document.createElement('span');
    h.className = 'vl-hartje';
    h.textContent = '♥';
    h.style.setProperty('--x', `${35 + Math.random() * 30}%`);
    h.style.setProperty('--s', `${16 + Math.random() * 16}px`);
    h.style.setProperty('--dx', `${(Math.random() - .5) * 160}px`);
    h.style.setProperty('--r', `${(Math.random() - .5) * 40}deg`);
    laag.append(h);
    h.addEventListener('animationend', () => h.remove());
  }

  function knuffel(el) {
    el.classList.remove('knuffel');
    void el.offsetWidth; // animatie herstarten
    el.classList.add('knuffel');
    el.dispatchEvent(new CustomEvent('vlammetje:knuffel', { bubbles: true }));
    if (reduce.matches) return;
    for (let i = 0; i < 6; i++) setTimeout(() => hartje(el), i * 70);
    for (let i = 0; i < 14; i++) setTimeout(() => vonk(el), i * 35);
  }

  function knipperen(el) {
    const volgende = () => {
      setTimeout(() => {
        el.classList.add('knipper');
        setTimeout(() => el.classList.remove('knipper'), 280);
        // soms een dubbele knipper
        if (Math.random() < .25) setTimeout(() => {
          el.classList.add('knipper');
          setTimeout(() => el.classList.remove('knipper'), 280);
        }, 420);
        volgende();
      }, 2600 + Math.random() * 4200);
    };
    volgende();
  }

  function init() {
    const elementen = document.querySelectorAll('[data-vlammetje]');
    if (!elementen.length) return;
    filterToevoegen();
    elementen.forEach((el) => {
      opbouwen(el);
      knipperen(el);
      el.addEventListener('click', () => knuffel(el));
      el.addEventListener('keydown', (e) => {
        if (el.tagName !== 'BUTTON' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); knuffel(el); }
      });
      el.addEventListener('animationend', (e) => { if (e.animationName === 'vl-knuffel') el.classList.remove('knuffel'); });
      // rustig opstijgende vonkjes zolang zichtbaar
      let zichtbaar = true;
      new IntersectionObserver(([i]) => { zichtbaar = i.isIntersecting; }).observe(el);
      setInterval(() => { if (zichtbaar && !reduce.matches && !document.hidden) vonk(el); }, 650);
    });
  }

  window.Vlammetje = { knuffel };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
