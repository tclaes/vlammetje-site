/* Definitieve site: instellingen toepassen, bestellen, en het huisje dat meespeelt met Vlammetje. */
(() => {
  'use strict';
  const L = window.BestelLogica;
  const C = { formExtraVelden: {}, ...(window.VLAMMETJE_CONFIG || {}) };
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const tekst = (v) => String(v ?? '').trim();

  function maak(tag, attrs = {}, ...kinderen) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    el.append(...kinderen);
    return el;
  }

  // ---------- Instellingen ----------
  const { status, ontbreekt } = L.verkoopStatus(C);
  if (ontbreekt.length) console.warn('Verkoop staat op "open", maar dit ontbreekt in config.js:', ontbreekt.join(', '));

  $$('[data-status]').forEach((el) => { el.hidden = el.dataset.status !== status; });
  const knopTekst = { open: 'Geef warmte ♥', binnenkort: 'Bekijk de totebag', gesloten: 'De totebag' };
  $$('[data-totebag-knop]').forEach((el) => { el.textContent = knopTekst[status]; });

  // De oproep om te geven verdwijnt zodra de verkoop gesloten is
  $$('[data-warm-cta]').forEach((el) => { el.hidden = status === 'gesloten'; });
  if (tekst(C.materiaal)) $('[data-materiaal]').textContent = tekst(C.materiaal);
  if (tekst(C.formaat)) $('[data-formaat]').textContent = tekst(C.formaat);

  if (tekst(C.makers)) {
    const el = $('[data-makers]');
    el.textContent = `Een actie van ${tekst(C.makers)}.`;
    el.hidden = false;
  }
  if (L.emailGeldig(C.contactEmail)) {
    const mail = tekst(C.contactEmail);
    $$('[data-contact]').forEach((el) => {
      el.querySelector('a').href = `mailto:${mail}`;
      el.querySelector('a').textContent = mail;
      el.hidden = false;
    });
  }
  if (tekst(C.formDienst)) $('[data-formdienst]').textContent = ` Het formulier wordt verstuurd via ${tekst(C.formDienst)}.`;

  // Naam en logo van De Warmste Week als officieel label: alleen na registratie
  if (L.httpsGeldig(C.dwwActieUrl)) {
    const blok = $('[data-dww]');
    const link = maak('a', { href: tekst(C.dwwActieUrl), rel: 'noopener' });
    if (tekst(C.dwwLogo)) link.append(maak('img', { src: tekst(C.dwwLogo), alt: 'De Warmste Week' }));
    else console.warn('dwwActieUrl is ingevuld, maar dwwLogo ontbreekt: alleen de link wordt getoond.');
    link.append(maak('span', {}, 'Bekijk onze actie bij De Warmste Week'));
    blok.append(link);
    blok.hidden = false;
  }

  // De link bij het formulier klapt de privacyuitleg onderaan meteen open
  $('a[href="#privacy"]').addEventListener('click', () => { $('#privacy').open = true; });

  // ---------- Bestellen ----------
  const form = $('#bestelformulier');
  const doel = $('[data-bevestiging]');
  // Nooit een gewone paginaverzending, ook niet als de verkoop dicht is
  form.addEventListener('submit', (e) => e.preventDefault());
  if (status === 'open') startFormulier();

  function startFormulier() {
    const knop = $('button[type="submit"]', form);
    const formfout = $('[data-formfout]');
    const gecontroleerd = ['naam', 'email', 'aantal', 'gift'];
    const gift = form.elements.gift;
    const aangepast = new Set();
    let bezig = false;

    const lees = () => Object.fromEntries(new FormData(form));

    function toonFout(naam, melding) {
      const veld = form.elements[naam];
      const fout = $(`#f-${naam}-fout`);
      fout.textContent = melding || '';
      fout.hidden = !melding;
      veld.setAttribute('aria-invalid', melding ? 'true' : 'false');
      const beschrijving = [veld.dataset.hulp, melding && fout.id].filter(Boolean).join(' ');
      if (beschrijving) veld.setAttribute('aria-describedby', beschrijving);
      else veld.removeAttribute('aria-describedby');
    }

    // Voorgestelde bedragen: knoppen die het bedragveld invullen
    const knoppen = L.suggesties(C).map((bedrag) => {
      const k = maak('button', { type: 'button', class: 'gift-knop', 'aria-pressed': 'false' }, `€ ${String(bedrag).replace('.', ',')}`);
      k.dataset.bedrag = bedrag;
      k.addEventListener('click', () => {
        gift.value = String(bedrag).replace('.', ',');
        gift.dispatchEvent(new Event('input', { bubbles: true }));
      });
      return k;
    });
    $('[data-suggesties]').replaceChildren(...knoppen);

    function toonGift() {
      const bedrag = L.bedragLezen(gift.value);
      $('[data-gift-totaal]').textContent = bedrag > 0 ? L.euro(bedrag) : '–';
      knoppen.forEach((k) => k.setAttribute('aria-pressed', String(Number(k.dataset.bedrag) === bedrag)));
      const { niveau, tekst: boodschap } = L.warmte(gift.value, C);
      $('[data-warmte]').dataset.warmte = niveau;
      $('[data-warmte-tekst]').textContent = boodschap;
      $('[data-gift-hulp]').textContent = `Jij kiest. Minstens ${L.euro(L.minimumGift(C, form.elements.aantal.value))}.`;
    }

    gecontroleerd.forEach((n) => form.elements[n].setAttribute('aria-invalid', 'false'));
    gift.setAttribute('aria-describedby', gift.dataset.hulp);
    toonGift();

    form.addEventListener('input', (e) => {
      aangepast.add(e.target.name);
      // Fouten verdwijnen zodra ze opgelost zijn, ook als een ander veld ze oplost (aantal bepaalt de minimumgift)
      const fouten = L.valideer(lees(), C);
      gecontroleerd.forEach((n) => {
        if (form.elements[n].getAttribute('aria-invalid') === 'true' && !fouten[n]) toonFout(n, '');
      });
      toonGift();
    });
    form.addEventListener('focusout', (e) => {
      const naam = e.target.name;
      if (gecontroleerd.includes(naam) && aangepast.has(naam)) toonFout(naam, L.valideer(lees(), C)[naam]);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (bezig) return;
      formfout.replaceChildren();
      const waarden = lees();
      const fouten = L.valideer(waarden, C);
      gecontroleerd.forEach((n) => toonFout(n, fouten[n]));
      const eerste = gecontroleerd.find((n) => fouten[n]);
      if (eerste) { form.elements[eerste].focus(); return; }

      // Honeypot: mensen zien dit veld niet
      if (waarden.website_hp) { formfout.textContent = 'Versturen lukte niet. Herlaad de pagina en probeer opnieuw.'; return; }

      const bestelling = L.maakBestelling(waarden);
      if (!L.httpsGeldig(C.formEndpoint)) { bevestig(bestelling, 'mail'); return; }

      bezig = true;
      knop.disabled = true;
      knop.textContent = 'Bezig met versturen…';
      try {
        const reactie = await verstuur(bestelling);
        bevestig(bestelling, 'formulier', reactie.mail === true);
      } catch (fout) {
        console.error(fout);
        formfout.append('Versturen lukte niet. Controleer je verbinding en probeer opnieuw.');
        if (L.emailGeldig(C.contactEmail)) {
          formfout.append(' Of ', maak('a', { href: L.mailtoLink(C, bestelling) }, 'bestel per e-mail'), '.');
        }
      } finally {
        bezig = false;
        knop.disabled = false;
        knop.textContent = 'Bestellen ♥';
      }
    });
  }

  async function verstuur(b) {
    const onderwerp = `Bestelling totebag: ${b.naam}`;
    const velden = { ...C.formExtraVelden, ...b, gift: b.gift.toFixed(2).replace('.', ','), _subject: onderwerp, subject: onderwerp };
    // Als gewone formuliertekst: dat leest Google Apps Script, en de browser hoeft niet eerst toestemming te vragen
    const data = new URLSearchParams(velden);
    const stop = new AbortController();
    const klok = setTimeout(() => stop.abort(), 15000);
    try {
      const antwoord = await fetch(C.formEndpoint, {
        method: 'POST', body: data, headers: { Accept: 'application/json' }, signal: stop.signal,
      });
      const json = await antwoord.json().catch(() => null);
      // Alleen een uitdrukkelijk "gelukt" telt: een foutpagina kan ook status 200 hebben
      if (!antwoord.ok || !(json?.success === true || json?.ok === true)) {
        throw new Error(`Bestelling niet bevestigd (status ${antwoord.status})`);
      }
      return json;
    } finally {
      clearTimeout(klok);
    }
  }

  function bevestig(b, via, gemaild = false) {
    const stuks = `${b.aantal} totebag${b.aantal > 1 ? 's' : ''}`;
    const delen = [];
    if (via === 'mail') {
      delen.push(
        maak('h3', {}, 'Nog één stap!'),
        maak('p', {}, 'Je bestelling is pas verstuurd als je de e-mail hieronder verzendt.'),
        maak('p', {}, maak('a', { class: 'knop', href: L.mailtoLink(C, b) }, 'Verstuur je bestelling per e-mail')),
        maak('p', {}, `Schrijf daarna je gift voor je ${stuks} over:`),
      );
    } else {
      delen.push(
        maak('h3', {}, `Dankjewel, ${b.naam}! ♥`),
        maak('p', {}, `We hebben je bestelling van ${stuks} ontvangen. Schrijf nu je gift over:`),
      );
    }
    const lijst = maak('dl');
    [['Bedrag', L.euro(b.gift)], ['Rekening', L.ibanTonen(C.iban)], ['Begunstigde', tekst(C.begunstigde)], ['Mededeling', b.mededeling]]
      .forEach(([dt, dd]) => lijst.append(maak('dt', {}, dt), maak('dd', {}, dd)));
    delen.push(lijst);
    if (gemaild) delen.push(maak('p', {}, `We stuurden deze gegevens ook naar ${b.email}. Niets ontvangen? Kijk bij je spam.`));

    const app = tekst(C.betaalApp) || 'je bank-app';
    if (tekst(C.betaalQr)) {
      delen.push(
        maak('p', {}, `Of scan de QR-code met ${app}. Vul zelf het bedrag en de mededeling in als dat gevraagd wordt.`),
        maak('img', { class: 'betaal-qr', src: tekst(C.betaalQr), alt: `QR-code om te betalen met ${app}`, width: '180', height: '180' }),
      );
    }
    if (L.httpsGeldig(C.betaalLink)) {
      delen.push(maak('p', {}, maak('a', { href: tekst(C.betaalLink), rel: 'noopener' }, `Betalen met ${app}`)));
    }

    delen.push(maak('p', {}, 'Hoe je je totebag krijgt, spreken we persoonlijk met je af.'));

    doel.replaceChildren(...delen);
    form.hidden = true;
    doel.hidden = false;
    doel.focus();
  }

  // ---------- Het huisje reageert op Vlammetjes knuffel ----------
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
