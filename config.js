/* Instellingen van de Vlammetje-site.
   Pas alleen de waarden aan (zie README.md). Let op: alles in dit bestand is openbaar. */
window.VLAMMETJE_CONFIG = {
  // Verkoop: 'binnenkort', 'open' of 'gesloten'.
  // 'open' werkt pas als iban, begunstigde en (formEndpoint of contactEmail) ingevuld zijn.
  verkoopStatus: 'binnenkort',

  // Totebag
  // Vrije gift: de koper kiest zelf het bedrag voor de hele bestelling
  minGift: 1,                    // laagste gift in euro per totebag, met een punt als decimaalteken
  giftSuggesties: [10, 15, 25],  // knoppen met voorgestelde bedragen ([] = geen knoppen)
  materiaal: '',        // bv. 'Biologisch katoen'
  formaat: '',          // bv. '38 × 42 cm, lange hengsels'

  // Betalen
  iban: '',             // bv. 'BE.. .... .... ....'
  begunstigde: '',      // naam op de rekening
  betaalApp: 'je bank-app', // naam bij de QR-code of betaallink
  betaalQr: '',         // pad naar de QR-afbeelding, bv. 'assets/img/betaal-qr.png'
  betaalLink: '',       // https-betaallink

  // Bestellingen ontvangen
  formEndpoint: '',     // https-adres van je Google-script (eindigt op /exec), zie google-sheet/README.md
  formDienst: '',       // komt in de privacytekst, bv. 'Google (Apps Script en Sheets)'
  formExtraVelden: {},  // extra velden die de dienst vraagt, bv. { access_key: '...' }

  // Over de actie
  contactEmail: '',     // verschijnt openbaar op de site
  makers: '',           // bv. 'Sam en Noor'

  // De Warmste Week: pas invullen NADAT de actie geregistreerd is
  dwwActieUrl: '',      // https-adres van jullie actiepagina
  dwwLogo: '',          // pad naar het officiële logo, bv. 'assets/img/dww-logo.svg'
};
