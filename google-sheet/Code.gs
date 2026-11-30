/* Vlammetje · bestellingen ontvangen in een Google Sheet.
   Plak dit in de Apps Script-editor van je eigen Sheet. Stappen: google-sheet/README.md.
   Vul de waarden hieronder in de editor in, niet in de openbare GitHub-versie. */

const INSTELLINGEN = {
  IBAN: '',               // rekening waarop kopers betalen, dezelfde als in config.js
  BEGUNSTIGDE: '',        // naam op de rekening
  MIN_GIFT: 1,            // laagste gift in euro per totebag, dezelfde als minGift in config.js
  MELDING_NAAR: '',       // leeg = je eigen Google-adres
  STUUR_BEVESTIGING: true, // mail met betaalgegevens naar de koper (die ziet dan jouw afzenderadres)
};

const TABBLAD = 'Bestellingen';
const KOLOMMEN = ['Datum', 'Naam', 'E-mail', 'Aantal', 'Opmerking', 'Gift (€)', 'Mededeling', 'Betaald'];
const MAX_AANTAL = 10;
const MAX_GIFT = 10000;
const MAILS_PER_ADRES_PER_UUR = 3;
const MAILS_PER_UUR = 30;
const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:".]{2,}$/;
const LIJKT_OP_LINK = /:\/\/|www\.|\.(com|be|nl|net|org|info|io|ru|xyz|top|eu|ly|co|me|app|link|shop|online|site|biz|click)\b/i;

/* Eén keer uitvoeren vanuit de editor: maakt het tabblad en vraagt de toestemmingen. */
function instellen() {
  const blad = haalBlad();
  MailApp.getRemainingDailyQuota();
  Logger.log('Klaar. Tabblad "%s" staat klaar. Meldingen gaan naar %s.', blad.getName(), meldingsAdres());
}

/* Open je het adres van de web-app in de browser, dan zie je of die bereikbaar is. */
function doGet() {
  return ContentService.createTextOutput('Dit adres ontvangt de bestellingen van Vlammetje.');
}

function doPost(e) {
  try {
    const b = lees((e && e.parameter) || {});
    if (!b) return antwoord({ success: false, fout: 'ongeldige bestelling' });

    const cache = CacheService.getScriptCache();
    const sleutel = vingerafdruk(b);
    const slot = LockService.getScriptLock();
    slot.waitLock(10000);
    try {
      // Dezelfde bestelling opnieuw (dubbelklik, trage verbinding): niet nog eens opslaan
      const eerder = cache.get(sleutel);
      if (eerder) return antwoord({ success: true, mail: eerder === 'mail' });
      schrijf(b);
      cache.put(sleutel, 'bewaard', 600);
    } finally {
      slot.releaseLock();
    }

    // De rij staat er; een mislukte mail mag de bestelling niet tegenhouden
    probeer(() => meld(b));
    const mail = probeer(() => bevestig(b, cache)) === true;
    if (mail) cache.put(sleutel, 'mail', 600);
    return antwoord({ success: true, mail: mail });
  } catch (fout) {
    console.error(fout);
    return antwoord({ success: false, fout: 'opslaan mislukt' });
  }
}

/* Controleert alles opnieuw: wat de browser stuurt, kan iedereen namaken. */
function lees(p) {
  const regel = (v, max) => String(v || '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max);
  const naam = regel(p.naam, 70);
  const email = regel(p.email, 120);
  const aantalTekst = regel(p.aantal, 3);
  const aantal = Number(aantalTekst);
  const giftTekst = regel(p.gift, 20).replace(/€|\s/g, '');
  const gift = /^\d+([.,]\d{1,2})?$/.test(giftTekst) ? Number(giftTekst.replace(',', '.')) : NaN;
  if (!naam || !EMAIL.test(email)) return null;
  if (!/^\d+$/.test(aantalTekst) || aantal < 1 || aantal > MAX_AANTAL) return null;
  const minimum = Math.round(INSTELLINGEN.MIN_GIFT * 100) * aantal / 100;
  if (!(gift >= minimum && gift <= MAX_GIFT)) return null;
  return {
    naam: naam, email: email, aantal: aantal, gift: gift,
    opmerking: regel(p.opmerking, 500),
    mededeling: mededeling(naam),
  };
}

/* Zelfde regels als op de site: alleen tekens die in een overschrijving mogen. */
function mededeling(naam) {
  const schoon = String(naam)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Za-z0-9 /?:().,'+-]/g, ' ')
    .replace(/\s+/g, ' ').trim();
  return ('Totebag ' + schoon).trim().slice(0, 140);
}

function haalBlad() {
  const bestand = SpreadsheetApp.getActiveSpreadsheet();
  let blad = bestand.getSheetByName(TABBLAD);
  if (!blad) {
    blad = bestand.insertSheet(TABBLAD);
    blad.appendRow(KOLOMMEN);
    blad.setFrozenRows(1);
    blad.getRange(1, 1, 1, KOLOMMEN.length).setFontWeight('bold');
  }
  return blad;
}

/* Tekst die als formule gelezen zou worden, komt er als gewone tekst in. */
const veilig = (v) => (/^[=+\-@]/.test(v) ? "'" + v : v);

function schrijf(b) {
  const blad = haalBlad();
  blad.appendRow([new Date(), veilig(b.naam), veilig(b.email), b.aantal, veilig(b.opmerking),
    b.gift, veilig(b.mededeling), false]);
  blad.getRange(blad.getLastRow(), KOLOMMEN.length).insertCheckboxes();
}

const euro = (bedrag) => '€ ' + bedrag.toFixed(2).replace('.', ',');
const meldingsAdres = () => INSTELLINGEN.MELDING_NAAR || Session.getEffectiveUser().getEmail();

function meld(b) {
  MailApp.sendEmail({
    to: meldingsAdres(),
    replyTo: b.email,
    subject: 'Bestelling totebag: ' + b.naam,
    body: [
      'Naam: ' + b.naam, 'E-mail: ' + b.email, 'Aantal: ' + b.aantal, 'Opmerking: ' + (b.opmerking || '-'), 'Gift: ' + euro(b.gift), 'Mededeling: ' + b.mededeling,
    ].join('\n'),
  });
}

/* Betaalgegevens naar de koper. Begrensd, zodat niemand dit kan misbruiken om anderen te mailen. */
function bevestig(b, cache) {
  if (!INSTELLINGEN.STUUR_BEVESTIGING || !INSTELLINGEN.IBAN || !INSTELLINGEN.BEGUNSTIGDE) return false;
  if (LIJKT_OP_LINK.test(b.naam) || MailApp.getRemainingDailyQuota() < 1) return false;
  const perAdres = 'mails-' + b.email.toLowerCase();
  const perUur = 'mails-uur-' + Math.floor(Date.now() / 3600000);
  const aantalAdres = Number(cache.get(perAdres) || 0);
  const aantalUur = Number(cache.get(perUur) || 0);
  if (aantalAdres >= MAILS_PER_ADRES_PER_UUR || aantalUur >= MAILS_PER_UUR) return false;
  MailApp.sendEmail({
    to: b.email,
    name: 'Vlammetje',
    subject: 'Je Vlammetje-totebag: zo betaal je je gift',
    body: [
      'Dag,', '',
      'Dankjewel voor je bestelling van ' + b.aantal + ' totebag' + (b.aantal > 1 ? 's' : '') + '!',
      'Schrijf je gift over met deze gegevens:', '',
      'Bedrag: ' + euro(b.gift), 'Rekening: ' + INSTELLINGEN.IBAN, 'Begunstigde: ' + INSTELLINGEN.BEGUNSTIGDE,
      'Mededeling: ' + b.mededeling, '',
      'Hoe je je totebag krijgt, spreken we persoonlijk met je af.', '',
      'Heb je niets besteld? Dan hoef je niets te doen.', '',
      'Warme groeten van Vlammetje',
    ].join('\n'),
  });
  cache.put(perAdres, String(aantalAdres + 1), 3600);
  cache.put(perUur, String(aantalUur + 1), 3600);
  return true;
}

function vingerafdruk(b) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    JSON.stringify([b.naam, b.email, b.aantal, b.opmerking, b.gift]), Utilities.Charset.UTF_8);
  return 'bestelling-' + Utilities.base64Encode(bytes);
}

function probeer(doe) {
  try { return doe(); } catch (fout) { console.error(fout); return false; }
}

function antwoord(gegevens) {
  return ContentService.createTextOutput(JSON.stringify(gegevens)).setMimeType(ContentService.MimeType.JSON);
}
