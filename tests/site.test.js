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

async function bekijk(config, scenario = '', { vlaggen = [] } = {}) {
  const map = fs.mkdtempSync(path.join(os.tmpdir(), 'vlammetje-'));
  try {
    for (const naam of ['assets', 'logo/kit', 'config.js', 'index.html']) {
      fs.cpSync(path.join(ROOT, naam), path.join(map, naam), { recursive: true });
    }
    if (config) {
      fs.appendFileSync(path.join(map, 'config.js'), `\nObject.assign(window.VLAMMETJE_CONFIG, ${JSON.stringify(config)});\n`);
    }
    // Na het laden het scenario uitvoeren en de uitslag in de pagina zetten
    const proef = `<script>
      window.addEventListener('load', () => setTimeout(async () => {
        const $ = (s) => document.querySelector(s);
        const wacht = () => new Promise((r) => setTimeout(r, 50));
        const uit = {};
        try { ${scenario} } catch (e) { uit.fout = String(e && e.stack || e); }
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
  uit.prijs = $('.prijs').textContent;
  uit.formulieren = document.querySelectorAll('form, input, textarea, [data-status]').length;
  uit.uitleg = $('.verkoopbericht').textContent;
  uit.contactZichtbaar = [...document.querySelectorAll('[data-contact]')].map((e) => !e.hidden);
  uit.dwwZichtbaar = !$('[data-dww]').hidden;
  uit.dwwHtml = $('[data-dww]').innerHTML;
  uit.tekst = document.querySelector('main').textContent + document.querySelector('footer').textContent;
  uit.cookies = document.cookie;
`;

test('standaardinstellingen: vrije gift, uitleg hoe je aan een totebag komt, geen formulier', async () => {
  const r = await bekijk(null, STAND);
  assert.equal(r.prijs, 'Vrije gift');
  assert.equal(r.formulieren, 0, 'er is geen bestelformulier meer');
  assert.match(r.uitleg, /Online bestellen kan niet/);
  assert.match(r.uitleg, /Vraag er gewoon een aan ons/);
  assert.deepEqual(r.contactZichtbaar, [false, false]);
  assert.equal(r.dwwZichtbaar, false);
  assert.equal(r.dwwHtml, '');
  assert.match(r.tekst, /ten voordele van De Warmste Week 2026/);
  assert.match(r.tekst, /twee vlammetjes/i);
  assert.doesNotMatch(r.tekst, /zichzelf een knuffel/);
  assert.equal(r.cookies, '');
});

test('contactadres: pas zichtbaar als het geldig is', async () => {
  const r = await bekijk({ contactEmail: 'actie@voorbeeld.test' }, `
    uit.mail = [...document.querySelectorAll('[data-contact] a')].map((a) => [a.getAttribute('href'), a.textContent]);
    uit.zichtbaar = [...document.querySelectorAll('[data-contact]')].map((e) => !e.hidden);`);
  assert.deepEqual(r.mail, Array(2).fill(['mailto:actie@voorbeeld.test', 'actie@voorbeeld.test']));
  assert.deepEqual(r.zichtbaar, [true, true]);

  const fout = await bekijk({ contactEmail: 'geen-mailadres' }, `
    uit.zichtbaar = [...document.querySelectorAll('[data-contact]')].map((e) => !e.hidden);`);
  assert.deepEqual(fout.zichtbaar, [false, false]);
});

test('materiaal en formaat: uit config, anders "volgt"', async () => {
  const leeg = await bekijk(null, `uit.t = [$('[data-materiaal]').textContent, $('[data-formaat]').textContent];`);
  assert.deepEqual(leeg.t, ['volgt', 'volgt']);
  const r = await bekijk({ materiaal: 'Katoen', formaat: '38 × 42 cm' },
    `uit.t = [$('[data-materiaal]').textContent, $('[data-formaat]').textContent];`);
  assert.deepEqual(r.t, ['Katoen', '38 × 42 cm']);
});

test('registratie: logo en link pas zichtbaar met actie-URL', async () => {
  const r = await bekijk({ dwwActieUrl: 'https://acties.dewarmsteweek.be/test', dwwLogo: 'logo/kit/web/icon-192.png' }, STAND);
  assert.equal(r.dwwZichtbaar, true);
  assert.match(r.dwwHtml, /href="https:\/\/acties\.dewarmsteweek\.be\/test"/);
  assert.match(r.dwwHtml, /<img[^>]+alt="De Warmste Week"/);
});

test('verminderde beweging: de vlammetjes en het huisje staan stil', async () => {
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
  assert.match(r.alt, /vlammetjes die elkaar een knuffel geven/);
});
