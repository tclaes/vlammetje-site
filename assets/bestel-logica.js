/* Rekenregels en controles voor de bestelflow. Zonder DOM, zodat ze ook in Node getest worden. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BestelLogica = factory();
})(this, function () {
  'use strict';

  const MIN_AANTAL = 1;
  const MAX_AANTAL = 10;
  const MAX_GIFT = 10000; // hoger is vrijwel zeker een tikfout
  const SUGGESTIES = [10, 15, 25];
  const WARMTE = ['Hoe meer, hoe warmer ♥', 'Een eerste vonkje. Dankjewel!', 'Lekker warm!', 'Gezellig, zo bij het haardvuur!', 'Wauw, wat een warme thuis! ♥'];
  const EMAIL = /^[^\s@<>()[\],;:"]+@[^\s@<>()[\],;:"]+\.[^\s@<>()[\],;:".]{2,}$/;

  const tekst = (v) => String(v ?? '').trim();
  const emailGeldig = (v) => EMAIL.test(tekst(v));

  function httpsGeldig(v) {
    try { return new URL(tekst(v)).protocol === 'https:'; } catch { return false; }
  }

  // IBAN-controle volgens mod 97
  function ibanGeldig(iban) {
    const s = tekst(iban).replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return false;
    if (s.startsWith('BE') && s.length !== 16) return false;
    const controle = Number(s.slice(2, 4));
    if (controle < 2 || controle > 98) return false;
    let rest = 0;
    for (const teken of s.slice(4) + s.slice(0, 4)) {
      for (const cijfer of String(parseInt(teken, 36))) rest = (rest * 10 + Number(cijfer)) % 97;
    }
    return rest === 1;
  }

  const ibanTonen = (iban) => tekst(iban).replace(/\s+/g, '').toUpperCase().replace(/(.{4})(?=.)/g, '$1 ');

  const bedragGeldig = (b) => typeof b === 'number' && Number.isFinite(b) && b > 0;

  // Wat een mens typt ("15", "12,50", "€ 20") naar een getal; anders NaN
  function bedragLezen(v) {
    const s = tekst(v).replace(/€|\s/g, '');
    return /^\d+([.,]\d{1,2})?$/.test(s) ? Number(s.replace(',', '.')) : NaN;
  }

  const minGift = (config) => config.minGift ?? 1;

  // De formulierstatus: 'open' alleen als bestellen echt kan werken
  function verkoopStatus(config) {
    const gewenst = config.verkoopStatus;
    if (gewenst === 'gesloten') return { status: 'gesloten', ontbreekt: [] };
    if (gewenst !== 'open') return { status: 'binnenkort', ontbreekt: [] };
    const ontbreekt = [];
    if (!bedragGeldig(minGift(config))) ontbreekt.push('minGift');
    if (!ibanGeldig(config.iban)) ontbreekt.push('geldig iban');
    if (!tekst(config.begunstigde)) ontbreekt.push('begunstigde');
    if (!httpsGeldig(config.formEndpoint) && !emailGeldig(config.contactEmail)) {
      ontbreekt.push('formEndpoint of contactEmail');
    }
    return { status: ontbreekt.length ? 'binnenkort' : 'open', ontbreekt };
  }

  function aantalGeldig(v) {
    const n = Number(tekst(v));
    return /^\d+$/.test(tekst(v)) && n >= MIN_AANTAL && n <= MAX_AANTAL;
  }

  // Laagste gift voor de hele bestelling; in centen rekenen om afrondingsfouten te vermijden
  const minimumGift = (config, aantal) =>
    (Math.round(minGift(config) * 100) * (aantalGeldig(aantal) ? Number(aantal) : MIN_AANTAL)) / 100;

  const suggesties = (config) =>
    (Array.isArray(config.giftSuggesties) ? config.giftSuggesties : SUGGESTIES).filter((b) => bedragGeldig(b) && b <= MAX_GIFT);

  // Warmtemeter: 0 = nog niets, 1 tot 4 volgens hoeveel voorgestelde bedragen de gift haalt
  function warmte(waarde, config = {}) {
    const bedrag = bedragLezen(waarde);
    if (!(bedrag > 0)) return { niveau: 0, tekst: WARMTE[0] };
    const eigen = suggesties(config);
    const drempels = eigen.length ? eigen : SUGGESTIES;
    const niveau = 1 + Math.round((drempels.filter((d) => bedrag >= d).length / drempels.length) * 3);
    return { niveau, tekst: WARMTE[niveau] };
  }

  const euro = (bedrag) => new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' }).format(bedrag);

  function giftFout(waarden, config) {
    if (!tekst(waarden.gift)) return 'Kies of typ het bedrag van je gift.';
    const bedrag = bedragLezen(waarden.gift);
    if (Number.isNaN(bedrag)) return 'Typ een bedrag in euro, bv. 15 of 12,50.';
    const minimum = minimumGift(config, waarden.aantal);
    if (bedrag < minimum) {
      const n = aantalGeldig(waarden.aantal) ? Number(waarden.aantal) : MIN_AANTAL;
      return `Voor ${n} totebag${n > 1 ? 's' : ''} is de laagste gift ${euro(minimum)}.`;
    }
    if (bedrag > MAX_GIFT) return `Wat gul! Kijk het bedrag even na, het formulier gaat tot ${euro(MAX_GIFT)}.`;
    return '';
  }

  function valideer(waarden, config = {}) {
    const fouten = {};
    if (!tekst(waarden.naam)) fouten.naam = 'Vul je naam in.';
    if (!tekst(waarden.email)) fouten.email = 'Vul je e-mailadres in.';
    else if (!emailGeldig(waarden.email)) fouten.email = 'Dit e-mailadres klopt niet. Kijk het even na, bv. naam@voorbeeld.be.';
    if (!aantalGeldig(waarden.aantal)) fouten.aantal = `Kies een geheel aantal van ${MIN_AANTAL} tot ${MAX_AANTAL}.`;
    const gift = giftFout(waarden, config);
    if (gift) fouten.gift = gift;
    return fouten;
  }

  // Mededeling met alleen tekens die in een Europese overschrijving mogen (max. 140)
  function mededeling(naam) {
    const schoon = tekst(naam)
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^A-Za-z0-9 /?:().,'+-]/g, ' ')
      .replace(/\s+/g, ' ').trim();
    return `Totebag ${schoon}`.trim().slice(0, 140);
  }

  function maakBestelling(waarden) {
    return {
      naam: tekst(waarden.naam),
      email: tekst(waarden.email),
      aantal: Number(tekst(waarden.aantal)),
      levering: tekst(waarden.levering),
      opmerking: tekst(waarden.opmerking),
      gift: bedragLezen(waarden.gift),
      mededeling: mededeling(waarden.naam),
    };
  }

  function mailtoLink(config, b) {
    const onderwerp = `Bestelling totebag: ${b.naam}`;
    const inhoud = [
      `Naam: ${b.naam}`, `E-mail: ${b.email}`, `Aantal: ${b.aantal}`, `Ophalen of leveren: ${b.levering}`,
      `Opmerking: ${b.opmerking || '-'}`, `Gift: ${euro(b.gift)}`, `Mededeling: ${b.mededeling}`,
    ].join('\r\n');
    return `mailto:${tekst(config.contactEmail)}?subject=${encodeURIComponent(onderwerp)}&body=${encodeURIComponent(inhoud)}`;
  }

  return {
    MIN_AANTAL, MAX_AANTAL, MAX_GIFT, emailGeldig, httpsGeldig, ibanGeldig, ibanTonen, bedragLezen, verkoopStatus,
    aantalGeldig, minimumGift, suggesties, warmte, euro, valideer, mededeling, maakBestelling, mailtoLink,
  };
});
