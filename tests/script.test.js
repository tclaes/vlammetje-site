/* Draait google-sheet/Code.gs tegen een nagebootste Google-omgeving. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const L = require('../assets/bestel-logica.js');

const CODE = fs.readFileSync(path.join(__dirname, '..', 'google-sheet', 'Code.gs'), 'utf8');
const GOED = { naam: 'Zoë Test', email: 'zoe@voorbeeld.be', aantal: '3', opmerking: '', gift: '42,50' };

function google({ instellingen = {}, quota = 100, bladStuk = false, mailStuk = false } = {}) {
  const rijen = []; const mails = []; const vinkjes = []; const geheugen = new Map(); let blad = null;
  const bereik = { setFontWeight() {} };
  const nieuwBlad = (naam) => ({
    getName: () => naam, appendRow: (r) => { if (bladStuk) throw new Error('stuk'); rijen.push([...r]); },
    setFrozenRows() {}, getLastRow: () => rijen.length,
    getRange: (rij) => ({ ...bereik, insertCheckboxes: () => vinkjes.push(rij) }),
  });
  const omgeving = {
    console: { error() {} },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheetByName: () => blad, insertSheet: (n) => (blad = nieuwBlad(n)) }) },
    MailApp: { getRemainingDailyQuota: () => quota, sendEmail: (m) => { if (mailStuk) throw new Error('mail'); mails.push(m); } },
    CacheService: { getScriptCache: () => ({ get: (k) => geheugen.get(k) ?? null, put: (k, v) => { assert.ok(k.length <= 250); geheugen.set(k, v); } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: (t) => ({ tekst: t, setMimeType() { return this; } }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'beheer@voorbeeld.test' }) },
    Utilities: { DigestAlgorithm: {}, Charset: {}, computeDigest: (_, s) => crypto.createHash('sha256').update(s).digest(), base64Encode: (b) => b.toString('base64') },
    Logger: { log() {} },
  };
  vm.createContext(omgeving);
  vm.runInContext(CODE + '\nthis.INSTELLINGEN = INSTELLINGEN;', omgeving);
  Object.assign(omgeving.INSTELLINGEN, { IBAN: 'BE68 5390 0754 7034', BEGUNSTIGDE: 'Testactie', ...instellingen });
  const post = (parameter) => JSON.parse(omgeving.doPost({ parameter }).tekst);
  return { post, rijen, mails, vinkjes, omgeving };
}

test('geldige bestelling: kop, rij, vinkje, melding en bevestiging', () => {
  const g = google();
  assert.deepEqual(g.post(GOED), { success: true, mail: true });
  assert.equal(g.rijen.length, 2);
  assert.equal(g.rijen[0][7], 'Betaald');
  assert.deepEqual(g.rijen[1].slice(1), ['Zoë Test', 'zoe@voorbeeld.be', 3, '', 42.5, 'Totebag Zoe Test', false]);
  assert.deepEqual(g.vinkjes.at(-1), 2);
  const [melding, koper] = g.mails;
  assert.equal(melding.to, 'beheer@voorbeeld.test');
  assert.equal(melding.replyTo, 'zoe@voorbeeld.be');
  assert.equal(koper.to, 'zoe@voorbeeld.be');
  for (const stuk of ['€ 42,50', 'BE68 5390 0754 7034', 'Testactie', 'Totebag Zoe Test']) assert.match(koper.body, new RegExp(stuk));
});

test('wat de site verstuurt, wordt door het script aanvaard met dezelfde mededeling', () => {
  const g = google();
  const b = L.maakBestelling({ ...GOED, naam: 'Zoë Van den Bröck', gift: '€ 1000' });
  const velden = Object.fromEntries(new URLSearchParams({ ...b, gift: b.gift.toFixed(2).replace('.', ',') }));
  assert.equal(g.post(velden).success, true);
  assert.equal(g.rijen[1][5], 1000);
  assert.equal(g.rijen[1][6], b.mededeling);
});

test('ongeldige bestellingen komen er niet in', () => {
  const g = google({ instellingen: { MIN_GIFT: 5 } });
  const fouten = [{ naam: ' ' }, { email: 'zoe@voorbeeld' }, { email: 'a@x.be,b@x.be' }, { aantal: '0' }, { aantal: '11' }, { aantal: '1.5' },
    { gift: '' }, { gift: 'veel' }, { gift: '14,99' }, { gift: '10001' }];
  for (const fout of fouten) assert.equal(g.post({ ...GOED, ...fout }).success, false, JSON.stringify(fout));
  assert.equal(g.post({}).success, false);
  assert.equal(JSON.parse(g.omgeving.doPost().tekst).success, false);
  assert.equal(g.rijen.length + g.mails.length, 0);
});

test('tekst die op een formule lijkt, wordt gewone tekst', () => {
  const g = google();
  g.post({ ...GOED, naam: '=HYPERLINK("x")', opmerking: '@iets' });
  const rij = g.rijen[1];
  for (const i of [1, 4]) assert.equal(rij[i][0], "'", rij[i]);
});

test('dezelfde bestelling twee keer: één rij', () => {
  const g = google();
  g.post(GOED);
  assert.deepEqual(g.post(GOED), { success: true, mail: true });
  assert.equal(g.rijen.length, 2);
  assert.equal(g.mails.length, 2);
  g.post({ ...GOED, gift: '50' });
  assert.equal(g.rijen.length, 3);
});

test('bevestigingsmails zijn begrensd, de rijen niet', () => {
  const g = google();
  const mails = [10, 11, 12, 13, 14].map((gift) => g.post({ ...GOED, gift: String(gift) }).mail);
  assert.deepEqual(mails, [true, true, true, false, false]);
  assert.equal(g.rijen.length, 6);
  const alle = google();
  for (let i = 0; i < 35; i++) alle.post({ ...GOED, email: `k${i}@voorbeeld.be` });
  assert.equal(alle.mails.filter((m) => m.to.startsWith('k')).length, 30);
});

test('geen bevestiging zonder quota, rekening of toestemming, of bij een link als naam', () => {
  for (const opties of [{ quota: 0 }, { instellingen: { IBAN: '' } }, { instellingen: { STUUR_BEVESTIGING: false } }]) {
    const g = google(opties);
    assert.deepEqual(g.post(GOED), { success: true, mail: false }, JSON.stringify(opties));
    assert.equal(g.rijen.length, 2);
  }
  for (const naam of ['kijk op www.slecht.test', 'https://slecht.test', 'win-nu.com']) {
    assert.equal(google().post({ ...GOED, naam }).mail, false, naam);
  }
  assert.equal(google().post({ ...GOED, naam: 'J.Peeters' }).mail, true);
});

test('mail mislukt: bestelling toch bewaard', () => {
  const g = google({ mailStuk: true });
  assert.deepEqual(g.post(GOED), { success: true, mail: false });
  assert.equal(g.rijen.length, 2);
});

test('opslaan mislukt: geen succes en geen mails', () => {
  const g = google({ bladStuk: true });
  assert.equal(g.post(GOED).success, false);
  assert.equal(g.mails.length, 0);
});
