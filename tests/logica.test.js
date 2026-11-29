const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../assets/bestel-logica.js');

// Voorbeeldrekening uit de IBAN-documentatie, geen echte rekening van de actie
const IBAN = 'BE68 5390 0754 7034';
const open = { verkoopStatus: 'open', prijs: 15, iban: IBAN, begunstigde: 'Testactie', formEndpoint: 'https://formulier.test/x' };

test('IBAN-controle', () => {
  assert.equal(L.ibanGeldig(IBAN), true);
  assert.equal(L.ibanGeldig('be68539007547034'), true);
  assert.equal(L.ibanGeldig('BE00 0000 0000 0000'), false);
  assert.equal(L.ibanGeldig('BE68 5390 0754 7035'), false);
  assert.equal(L.ibanGeldig(''), false);
  assert.equal(L.ibanTonen('be68539007547034'), IBAN);
});

test('verkoopstatus', () => {
  assert.equal(L.verkoopStatus({}).status, 'binnenkort');
  assert.equal(L.verkoopStatus({ verkoopStatus: 'gesloten' }).status, 'gesloten');
  assert.equal(L.verkoopStatus(open).status, 'open');
});

test('"open" zonder volledige gegevens blijft "binnenkort"', () => {
  for (const fout of [{ prijs: null }, { prijs: 0 }, { iban: 'BE00 0000 0000 0000' }, { begunstigde: ' ' }, { formEndpoint: '' }, { formEndpoint: 'http://x.test' }]) {
    const r = L.verkoopStatus({ ...open, ...fout });
    assert.equal(r.status, 'binnenkort', JSON.stringify(fout));
    assert.ok(r.ontbreekt.length);
  }
  assert.equal(L.verkoopStatus({ ...open, formEndpoint: '', contactEmail: 'actie@voorbeeld.test' }).status, 'open');
});

test('totaalbedragen', () => {
  assert.equal(L.totaal(15, 1), 15);
  assert.equal(L.totaal(15, 3), 45);
  assert.equal(L.totaal(12.9, 3), 38.7);
  assert.match(L.euro(45), /45,00/);
});

test('validatie', () => {
  const goed = { naam: 'Sam', email: 'sam@voorbeeld.be', aantal: '1' };
  assert.deepEqual(L.valideer(goed), {});
  assert.ok(L.valideer({ ...goed, naam: '  ' }).naam);
  assert.ok(L.valideer({ ...goed, email: '' }).email);
  assert.ok(L.valideer({ ...goed, email: 'sam@voorbeeld' }).email);
  for (const aantal of ['', '0', '11', '1.5', '-1', 'twee']) assert.ok(L.valideer({ ...goed, aantal }).aantal, aantal);
  assert.deepEqual(L.valideer({ ...goed, aantal: '10' }), {});
});

test('mededeling bevat alleen toegelaten tekens', () => {
  assert.equal(L.mededeling('Zoë Van den Bröck'), 'Totebag Zoe Van den Brock');
  assert.equal(L.mededeling('<b>"x"&'), 'Totebag b x');
  assert.ok(L.mededeling('a'.repeat(300)).length <= 140);
});

test('mailto bevat de bestelling', () => {
  const b = L.maakBestelling({ naam: 'Sam', email: 'sam@voorbeeld.be', aantal: '3', levering: 'Ophalen' }, open);
  const link = decodeURIComponent(L.mailtoLink({ contactEmail: 'actie@voorbeeld.test' }, b));
  assert.match(link, /^mailto:actie@voorbeeld\.test\?/);
  assert.match(link, /Aantal: 3/);
  assert.match(link, /45,00/);
});
