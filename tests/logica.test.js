const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../assets/bestel-logica.js');

// Voorbeeldrekening uit de IBAN-documentatie, geen echte rekening van de actie
const IBAN = 'BE68 5390 0754 7034';
const open = { verkoopStatus: 'open', minGift: 5, iban: IBAN, begunstigde: 'Testactie', formEndpoint: 'https://formulier.test/x' };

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
  for (const fout of [{ minGift: 0 }, { minGift: '5' }, { iban: 'BE00 0000 0000 0000' }, { begunstigde: ' ' }, { formEndpoint: '' }, { formEndpoint: 'http://x.test' }]) {
    const r = L.verkoopStatus({ ...open, ...fout });
    assert.equal(r.status, 'binnenkort', JSON.stringify(fout));
    assert.ok(r.ontbreekt.length);
  }
  assert.equal(L.verkoopStatus({ ...open, formEndpoint: '', contactEmail: 'actie@voorbeeld.test' }).status, 'open');
});

test('bedragen lezen zoals mensen ze typen', () => {
  for (const [invoer, bedrag] of [['15', 15], [' 12,50 ', 12.5], ['12.5', 12.5], ['€ 20', 20]]) assert.equal(L.bedragLezen(invoer), bedrag, invoer);
  for (const fout of ['', 'veel', '-5', '1.000', '12,505', '1e3', '12,']) assert.ok(Number.isNaN(L.bedragLezen(fout)), fout);
  assert.match(L.euro(45), /45,00/);
});

test('minimumgift per totebag', () => {
  assert.equal(L.minimumGift(open, 1), 5);
  assert.equal(L.minimumGift(open, '3'), 15);
  assert.equal(L.minimumGift({ minGift: 12.9 }, 3), 38.7);
  assert.equal(L.minimumGift({}, 2), 2);
  assert.equal(L.minimumGift(open, 'veel'), 5);
});

test('voorgestelde bedragen en warmtemeter', () => {
  assert.deepEqual(L.suggesties({}), [10, 15, 25]);
  assert.deepEqual(L.suggesties({ giftSuggesties: [] }), []);
  assert.deepEqual(L.suggesties({ giftSuggesties: [5, 0, '10', -1, 20] }), [5, 20]);
  const niveaus = ['', 'abc', '0', '2', '10', '15', '25', '500'].map((v) => L.warmte(v, {}).niveau);
  assert.deepEqual(niveaus, [0, 0, 0, 1, 2, 3, 4, 4]);
  assert.equal(L.warmte('40', { giftSuggesties: [] }).niveau, 4);
  assert.match(L.warmte('', {}).tekst, /Hoe meer, hoe warmer/);
});

test('validatie', () => {
  const goed = { naam: 'Sam', email: 'sam@voorbeeld.be', aantal: '1', gift: '15' };
  assert.deepEqual(L.valideer(goed), {});
  assert.ok(L.valideer({ ...goed, naam: '  ' }).naam);
  assert.ok(L.valideer({ ...goed, email: '' }).email);
  assert.ok(L.valideer({ ...goed, email: 'sam@voorbeeld' }).email);
  for (const aantal of ['', '0', '11', '1.5', '-1', 'twee']) assert.ok(L.valideer({ ...goed, aantal }).aantal, aantal);
  assert.deepEqual(L.valideer({ ...goed, aantal: '10' }), {});
});

test('validatie van de gift', () => {
  const goed = { naam: 'Sam', email: 'sam@voorbeeld.be', aantal: '3', gift: '15' };
  assert.deepEqual(L.valideer(goed, open), {});
  assert.match(L.valideer({ ...goed, gift: '' }, open).gift, /bedrag van je gift/);
  assert.match(L.valideer({ ...goed, gift: 'veel' }, open).gift, /bv\. 15/);
  assert.match(L.valideer({ ...goed, gift: '14,99' }, open).gift, /3 totebags.*15,00/);
  assert.deepEqual(L.valideer({ ...goed, gift: String(L.MAX_GIFT) }, open), {});
  assert.ok(L.valideer({ ...goed, gift: String(L.MAX_GIFT + 1) }, open).gift);
});

test('mededeling bevat alleen toegelaten tekens', () => {
  assert.equal(L.mededeling('Zoë Van den Bröck'), 'Totebag Zoe Van den Brock');
  assert.equal(L.mededeling('<b>"x"&'), 'Totebag b x');
  assert.ok(L.mededeling('a'.repeat(300)).length <= 140);
});

test('mailto bevat de bestelling', () => {
  const b = L.maakBestelling({ naam: 'Sam', email: 'sam@voorbeeld.be', aantal: '3', gift: '42,50', levering: 'Ophalen' });
  const link = decodeURIComponent(L.mailtoLink({ contactEmail: 'actie@voorbeeld.test' }, b));
  assert.match(link, /^mailto:actie@voorbeeld\.test\?/);
  assert.match(link, /Aantal: 3/);
  assert.match(link, /Gift: .*42,50/);
});
