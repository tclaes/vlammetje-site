/* Instellingen van de Vlammetje-site.
   Pas alleen de waarden aan (zie README.md). Let op: alles in dit bestand is openbaar. */
window.VLAMMETJE_CONFIG = {
  // Verkoop: 'binnenkort', 'open' of 'gesloten'.
  // 'open' werkt pas als prijs, iban, begunstigde en (formEndpoint of contactEmail) ingevuld zijn.
  verkoopStatus: 'binnenkort',

  // Totebag
  prijs: null,          // euro per stuk, met een punt als decimaalteken, bv. 12.5
  materiaal: '',        // bv. 'Biologisch katoen'
  formaat: '',          // bv. '38 × 42 cm, lange hengsels'
  leverOpties: ['Ophalen', 'Leveren in de buurt'],

  // Betalen
  iban: '',             // bv. 'BE.. .... .... ....'
  begunstigde: '',      // naam op de rekening
  betaalApp: 'je bank-app', // naam bij de QR-code of betaallink
  betaalQr: '',         // pad naar de QR-afbeelding, bv. 'assets/img/betaal-qr.png'
  betaalLink: '',       // https-betaallink

  // Bestellingen ontvangen
  formEndpoint: '',     // https-adres van de formulierdienst
  formDienst: '',       // naam van die dienst (komt in de privacytekst)
  formExtraVelden: {},  // extra velden die de dienst vraagt, bv. { access_key: '...' }

  // Over de actie
  contactEmail: '',     // verschijnt openbaar op de site
  makers: '',           // bv. 'Sam en Noor'

  // De Warmste Week: pas invullen NADAT de actie geregistreerd is
  dwwActieUrl: '',      // https-adres van jullie actiepagina
  dwwLogo: '',          // pad naar het officiële logo, bv. 'assets/img/dww-logo.svg'
};
