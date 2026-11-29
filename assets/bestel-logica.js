/* Rekenregels en controles voor de bestelflow. Zonder DOM, zodat ze ook in Node getest worden. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BestelLogica = factory();
})(this, function () {
  'use strict';

  const MIN_AANTAL = 1;
  const MAX_AANTAL = 10;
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

  const prijsGeldig = (p) => typeof p === 'number' && Number.isFinite(p) && p > 0;

  // De formulierstatus: 'open' alleen als bestellen echt kan werken
  function verkoopStatus(config) {
    const gewenst = config.verkoopStatus;
    if (gewenst === 'gesloten') return { status: 'gesloten', ontbreekt: [] };
    if (gewenst !== 'open') return { status: 'binnenkort', ontbreekt: [] };
    const ontbreekt = [];
    if (!prijsGeldig(config.prijs)) ontbreekt.push('prijs');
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

  // In centen rekenen om afrondingsfouten te vermijden
  const totaal = (prijs, aantal) => (Math.round(prijs * 100) * Number(aantal)) / 100;

  const euro = (bedrag) => new Intl.NumberFormat('nl-BE', { style: 'currency', currency: 'EUR' }).format(bedrag);

  function valideer(waarden) {
    const fouten = {};
    if (!tekst(waarden.naam)) fouten.naam = 'Vul je naam in.';
    if (!tekst(waarden.email)) fouten.email = 'Vul je e-mailadres in.';
    else if (!emailGeldig(waarden.email)) fouten.email = 'Dit e-mailadres klopt niet. Kijk het even na, bv. naam@voorbeeld.be.';
    if (!aantalGeldig(waarden.aantal)) fouten.aantal = `Kies een geheel aantal van ${MIN_AANTAL} tot ${MAX_AANTAL}.`;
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

  function maakBestelling(waarden, config) {
    const aantal = Number(tekst(waarden.aantal));
    return {
      naam: tekst(waarden.naam),
      email: tekst(waarden.email),
      aantal,
      levering: tekst(waarden.levering),
      opmerking: tekst(waarden.opmerking),
      totaal: totaal(config.prijs, aantal),
      mededeling: mededeling(waarden.naam),
    };
  }

  function mailtoLink(config, b) {
    const onderwerp = `Bestelling totebag: ${b.naam}`;
    const inhoud = [
      `Naam: ${b.naam}`, `E-mail: ${b.email}`, `Aantal: ${b.aantal}`, `Ophalen of leveren: ${b.levering}`,
      `Opmerking: ${b.opmerking || '-'}`, `Totaal: ${euro(b.totaal)}`, `Mededeling: ${b.mededeling}`,
    ].join('\r\n');
    return `mailto:${tekst(config.contactEmail)}?subject=${encodeURIComponent(onderwerp)}&body=${encodeURIComponent(inhoud)}`;
  }

  return {
    MIN_AANTAL, MAX_AANTAL, emailGeldig, httpsGeldig, ibanGeldig, ibanTonen, prijsGeldig, verkoopStatus,
    aantalGeldig, totaal, euro, valideer, mededeling, maakBestelling, mailtoLink,
  };
});
