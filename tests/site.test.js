/* Controleert de site in een echte (headless) Chrome, met telkens een andere config.js.
   Vereist Google Chrome; ander pad? Zet CHROME=/pad/naar/chrome. Geen netwerkverkeer nodig. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IBAN = 'BE68 5390 0754 7034'; // voorbeeld-IBAN
const OPEN = { verkoopStatus: 'open', minGift: 5, iban: IBAN, begunstigde: 'Testactie', formEndpoint: 'https://formulier.test/x' };

async function bekijk(config, scenario = '', { vlaggen = [], antwoord = 200, inhoud = '{"success":true}' } = {}) {
  const map = fs.mkdtempSync(path.join(os.tmpdir(), 'vlammetje-'));
  try {
    for (const naam of ['assets', 'logo/kit', 'config.js', 'index.html']) {
      fs.cpSync(path.join(ROOT, naam), path.join(map, naam), { recursive: true });
    }
    if (config) {
      fs.appendFileSync(path.join(map, 'config.js'), `\nObject.assign(window.VLAMMETJE_CONFIG, ${JSON.stringify(config)});\n`);
    }
    // Netwerk nabootsen en na het laden het scenario uitvoeren
    const proef = `<script>
      window.verzonden = [];
      window.fetch = async (url, opties) => { window.verzonden.push({ url, soort: opties.body.constructor.name, velden: Object.fromEntries(opties.body) });
        return new Response(${JSON.stringify(inhoud)}, { status: ${antwoord} }); };
      window.addEventListener('load', () => setTimeout(async () => {
        const $ = (s) => document.querySelector(s);
        const vul = (naam, waarde) => { const v = $('#bestelformulier').elements[naam]; v.value = waarde; v.dispatchEvent(new Event('input', { bubbles: true })); };
        const verstuur = () => $('#bestelformulier').requestSubmit();
        const wacht = () => new Promise((r) => setTimeout(r, 50));
        const uit = {};
        try { ${scenario} } catch (e) { uit.fout = String(e && e.stack || e); }
        uit.verzonden = window.verzonden;
        const pre = document.createElement('pre'); pre.id = 'uitslag';
        pre.textContent = btoa(unescape(encodeURIComponent(JSON.stringify(uit)))); document.body.append(pre);
      }, 300));
    </script>`;
    const html = fs.readFileSync(path.join(map, 'index.html'), 'utf8')
      .replace(/<link[^>]+fonts\.(googleapis|gstatic)[^>]*>\n?/g, '')
      .replace('<script src="config.js" defer></script>', `${proef}\n<script src="config.js" defer></script>`);
    fs.writeFileSync(path.join(map, 'index.html'), html);
    const dom = await new Promise((klaar, mis) => {
      execFile(CHROME, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(map, 'profiel')}`,
        '--virtual-time-budget=5000', ...vlaggen, '--dump-dom', `file://${path.join(map, 'index.html')}`],
      { maxBuffer: 20e6, timeout: 45000 }, (fout, stdout) => (stdout ? klaar(stdout) : mis(fout)));
    });
    const m = dom.match(/<pre id="uitslag">([^<]+)<\/pre>/);
    assert.ok(m, 'scenario gaf geen uitslag');
    const uit = JSON.parse(Buffer.from(m[1], 'base64').toString('utf8'));
    assert.equal(uit.fout, undefined);
    return uit;
  } finally {
    fs.rmSync(map, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

const STAND = `
  uit.zichtbaar = [...document.querySelectorAll('[data-status]')].filter((e) => !e.hidden).map((e) => e.dataset.status);
  uit.prijs = $('.prijs').textContent;
  uit.oproep = [...document.querySelectorAll('[data-warm-cta]')].map((e) => e.hidden ? '' : e.textContent);
  uit.knop = $('[data-totebag-knop]').textContent;
  uit.dwwZichtbaar = !$('[data-dww]').hidden;
  uit.dwwHtml = $('[data-dww]').innerHTML;
  uit.tekst = document.querySelector('main').textContent + document.querySelector('footer').textContent;
  uit.cookies = document.cookie;
`;

test('standaardinstellingen: binnenkort, geen officieel logo, geen rekeningnummer', async () => {
  const r = await bekijk(null, STAND);
  assert.deepEqual(r.zichtbaar, ['binnenkort']);
  assert.equal(r.prijs, 'Vrije gift');
  assert.equal(r.oproep.length, 2);
  r.oproep.forEach((t) => assert.match(t, /hoe meer, hoe warmer/i));
  assert.equal(r.knop, 'Bekijk de totebag');
  assert.equal(r.dwwZichtbaar, false);
  assert.equal(r.dwwHtml, '');
  assert.doesNotMatch(r.tekst, /BE\d{2} ?\d{4}/);
  assert.match(r.tekst, /ten voordele van De Warmste Week 2026/);
  assert.equal(r.cookies, '');
});

test('privacyuitleg staat dichtgeklapt onderaan en opent via de link bij het formulier', async () => {
  const r = await bekijk(OPEN, `
    const p = $('#privacy');
    uit.plaats = p.closest('footer') !== null && p.parentElement.lastElementChild === p;
    uit.eerst = p.open;
    $('#bestelformulier a[href="#privacy"]').click(); await wacht();
    uit.daarna = p.open;
    uit.dienst = $('[data-formdienst]').textContent;`);
  assert.equal(r.plaats, true);
  assert.equal(r.eerst, false);
  assert.equal(r.daarna, true);
});

test('gesloten: bedankboodschap, geen formulier', async () => {
  const r = await bekijk({ verkoopStatus: 'gesloten' }, STAND);
  assert.deepEqual(r.zichtbaar, ['gesloten']);
  assert.deepEqual(r.oproep, ['', '']);
});

test('open met ongeldig IBAN: formulier blijft dicht', async () => {
  const r = await bekijk({ ...OPEN, iban: 'BE00 0000 0000 0000' }, STAND);
  assert.deepEqual(r.zichtbaar, ['binnenkort']);
});

test('registratie: logo en link pas zichtbaar met actie-URL', async () => {
  const r = await bekijk({ dwwActieUrl: 'https://acties.dewarmsteweek.be/test', dwwLogo: 'logo/kit/web/icon-192.png' }, STAND);
  assert.equal(r.dwwZichtbaar, true);
  assert.match(r.dwwHtml, /href="https:\/\/acties\.dewarmsteweek\.be\/test"/);
  assert.match(r.dwwHtml, /<img[^>]+alt="De Warmste Week"/);
});

test('ontbrekend e-mailadres: niets verzonden, fout bij het veld, focus erop', async () => {
  const r = await bekijk(OPEN, `
    vul('naam', 'Sam'); verstuur(); await wacht();
    uit.melding = $('#f-email-fout').textContent;
    uit.ongeldig = $('#f-email').getAttribute('aria-invalid');
    uit.beschrijving = $('#f-email').getAttribute('aria-describedby');
    uit.focus = document.activeElement.id;
    vul('email', 'sam@voorbeeld.be');
    uit.naHerstel = $('#f-email').getAttribute('aria-invalid');`);
  assert.equal(r.verzonden.length, 0);
  assert.match(r.melding, /e-mailadres/);
  assert.equal(r.ongeldig, 'true');
  assert.equal(r.beschrijving, 'f-email-fout');
  assert.equal(r.focus, 'f-email');
  assert.equal(r.naHerstel, 'false');
});

test('voorgesteld bedrag: veld gevuld, warmtemeter groeit, niets vooraf gekozen', async () => {
  const r = await bekijk(OPEN, `
    const knoppen = [...document.querySelectorAll('.gift-knop')];
    const stand = () => [$('#f-gift').value, $('[data-warmte]').dataset.warmte, knoppen.map((k) => k.getAttribute('aria-pressed')).join()];
    uit.knoppen = knoppen.map((k) => k.textContent);
    uit.begin = stand();
    knoppen[0].click(); uit.laag = stand();
    knoppen[2].click(); uit.hoog = stand();
    uit.totaal = $('[data-gift-totaal]').textContent;
    uit.boodschap = $('[data-warmte-tekst]').textContent;`);
  assert.deepEqual(r.knoppen, ['€ 10', '€ 15', '€ 25']);
  assert.deepEqual(r.begin, ['', '0', 'false,false,false']);
  assert.deepEqual(r.laag, ['10', '2', 'true,false,false']);
  assert.deepEqual(r.hoog, ['25', '4', 'false,false,true']);
  assert.match(r.totaal, /25,00/);
  assert.match(r.boodschap, /warme thuis/);
  assert.equal(r.verzonden.length, 0, 'een bedrag kiezen verzendt niets');
});

test('te lage gift: niets verzonden, uitleg bij het veld, weg zodra het aantal klopt', async () => {
  const r = await bekijk(OPEN, `
    vul('naam', 'Sam'); vul('email', 'sam@voorbeeld.be'); vul('aantal', '3'); vul('gift', '12'); verstuur(); await wacht();
    uit.melding = $('#f-gift-fout').textContent;
    uit.beschrijving = $('#f-gift').getAttribute('aria-describedby');
    uit.focus = document.activeElement.id;
    vul('aantal', '2');
    uit.naHerstel = [$('#f-gift').getAttribute('aria-invalid'), $('#f-gift').getAttribute('aria-describedby'), $('#f-gift-fout').hidden];
    uit.hulp = $('#f-gift-hulp').textContent;`);
  assert.equal(r.verzonden.length, 0);
  assert.match(r.melding, /3 totebags.*15,00/);
  assert.equal(r.beschrijving, 'f-gift-hulp f-gift-fout');
  assert.equal(r.focus, 'f-gift');
  assert.deepEqual(r.naHerstel, ['false', 'f-gift-hulp', true]);
  assert.match(r.hulp, /10,00/);
});

for (const [aantal, invoer, bedrag] of [[1, '12,50', '12,50'], [3, '45', '45,00']]) {
  test(`geldige bestelling van ${aantal}: verzonden en juist bedrag`, async () => {
    const r = await bekijk({ ...OPEN, betaalQr: 'logo/kit/web/icon-192.png', betaalLink: 'https://betaal.test/x' }, `
      vul('naam', 'Zoë Test'); vul('email', 'zoe@voorbeeld.be'); vul('aantal', '${aantal}'); vul('gift', '${invoer}');
      uit.totaal = $('[data-gift-totaal]').textContent;
      verstuur(); verstuur(); await wacht();
      uit.bevestiging = $('[data-bevestiging]').textContent;
      uit.formVerborgen = $('#bestelformulier').hidden;
      uit.qr = !!$('.betaal-qr');
      uit.link = !!$('[data-bevestiging] a[href="https://betaal.test/x"]');
      uit.focus = document.activeElement.hasAttribute('data-bevestiging');`);
    assert.equal(r.verzonden.length, 1, 'dubbel klikken mag niet dubbel verzenden');
    assert.equal(r.verzonden[0].url, OPEN.formEndpoint);
    const v = r.verzonden[0].velden;
    assert.equal(v.naam, 'Zoë Test');
    assert.equal(v.aantal, String(aantal));
    assert.equal('levering' in v, false);
    assert.match(r.bevestiging, /persoonlijk met je af/);
    assert.equal(r.verzonden[0].soort, 'URLSearchParams');
    assert.doesNotMatch(r.bevestiging, /ook naar/);
    assert.equal(v.gift, bedrag);
    assert.match(r.totaal, new RegExp(bedrag));
    assert.match(r.bevestiging, new RegExp(bedrag));
    assert.match(r.bevestiging, /BE68 5390 0754 7034/);
    assert.match(r.bevestiging, /Totebag Zoe Test/);
    assert.ok(r.formVerborgen && r.qr && r.link && r.focus);
  });
}

test('formulierdienst faalt: melding, gegevens blijven staan', async () => {
  const r = await bekijk(OPEN, `
    vul('naam', 'Sam'); vul('email', 'sam@voorbeeld.be'); vul('gift', '15'); verstuur(); await wacht();
    uit.melding = $('[data-formfout]').textContent;
    uit.naam = $('#f-naam').value;
    uit.knopUit = $('#bestelformulier button[type=submit]').disabled;
    uit.formVerborgen = $('#bestelformulier').hidden;`, { antwoord: 500 });
  assert.match(r.melding, /lukte niet/);
  assert.equal(r.naam, 'Sam');
  assert.equal(r.knopUit, false);
  assert.equal(r.formVerborgen, false);
});

for (const [geval, inhoud] of [['foutpagina met status 200', '<html>Fout</html>'], ['weigering', '{"success":false}'], ['leeg antwoord', '{}']]) {
  test(`${geval}: geen valse bevestiging`, async () => {
    const r = await bekijk(OPEN, `
      vul('naam', 'Sam'); vul('email', 'sam@voorbeeld.be'); vul('gift', '15'); verstuur(); await wacht();
      uit.melding = $('[data-formfout]').textContent;
      uit.formVerborgen = $('#bestelformulier').hidden;`, { inhoud });
    assert.match(r.melding, /lukte niet/);
    assert.equal(r.formVerborgen, false);
  });
}

test('bevestigingsmail verstuurd: het scherm zegt waarheen', async () => {
  const r = await bekijk(OPEN, `
    vul('naam', 'Sam'); vul('email', 'sam@voorbeeld.be'); vul('gift', '1000'); verstuur(); await wacht();
    uit.bevestiging = $('[data-bevestiging]').textContent;`, { inhoud: '{"success":true,"mail":true}' });
  assert.match(r.bevestiging, /ook naar sam@voorbeeld\.be/);
  assert.equal(r.verzonden[0].velden.gift, '1000,00');
});

test('honeypot ingevuld: niets verzonden', async () => {
  const r = await bekijk(OPEN, `
    vul('naam', 'Bot'); vul('email', 'bot@voorbeeld.be'); vul('gift', '15'); vul('website_hp', 'spam'); verstuur(); await wacht();`);
  assert.equal(r.verzonden.length, 0);
});

test('zonder formulierdienst: e-mailstap met duidelijke melding', async () => {
  const r = await bekijk({ ...OPEN, formEndpoint: '', contactEmail: 'actie@voorbeeld.test' }, `
    vul('naam', 'Sam'); vul('email', 'sam@voorbeeld.be'); vul('gift', '15'); verstuur(); await wacht();
    uit.bevestiging = $('[data-bevestiging]').textContent;
    uit.mail = $('[data-bevestiging] a[href^="mailto:actie@voorbeeld.test"]') !== null;`);
  assert.match(r.bevestiging, /pas verstuurd als je de e-mail/);
  assert.ok(r.mail);
});

test('verminderde beweging: Vlammetje en huisje staan stil', async () => {
  const r = await bekijk(null, `
    const naam = (s) => getComputedStyle($(s)).animationName;
    $('.vlammetje').click(); $('.vlammetje').classList.add('knipper'); await wacht();
    uit.animaties = ['.vl-figuur', '.vl-gloed', '.vl-toppen', '.vl-ooglid', '.dak', '.huis-alles path', '.krabbel.k1', '.vlam-trap svg'].map(naam);
    uit.filters = ['.vl-toppen', '.huis-alles'].map((s) => getComputedStyle($(s)).filter);
    uit.deeltjes = ['.vl-vonken', '.rook'].map((s) => getComputedStyle($(s)).display);
    uit.alt = $('.vlammetje').getAttribute('aria-label');`, { vlaggen: ['--force-prefers-reduced-motion'] });
  assert.deepEqual(r.animaties, Array(8).fill('none'));
  assert.deepEqual(r.filters, ['none', 'none']);
  assert.deepEqual(r.deeltjes, ['none', 'none']);
  assert.match(r.alt, /geel-oranje vlammetje dat zichzelf een knuffel geeft/);
});
