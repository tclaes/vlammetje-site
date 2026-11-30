# Bestellingen in een Google Sheet

Elke bestelling wordt een rij in jouw Sheet, jij krijgt een mail en de koper krijgt de betaalgegevens.
Reken op een kwartier. Doe dit in het Google-account dat de bestellingen mag zien.

**Vooraf:** de koper ziet het adres van dat account als afzender van de bevestigingsmail. Wil je dat niet,
gebruik dan een apart account of zet `STUUR_BEVESTIGING` op `false`.

## 1. Sheet en script

1. Maak een nieuwe Sheet via <https://sheets.new> en noem ze `Vlammetje bestellingen`. Deel ze niet openbaar.
2. Kies **Extensies → Apps Script**.
3. Wis de voorbeeldcode en plak de volledige inhoud van [`Code.gs`](Code.gs).
4. Vul bovenaan `IBAN`, `BEGUNSTIGDE` en `MIN_GIFT` in en klik op **Opslaan**.

## 2. Toestemming geven

1. Kies bovenaan de functie `instellen` en klik op **Uitvoeren**.
2. Google vraagt toestemming om je Sheet te bewerken en mails te sturen. Waarschuwt Google dat de app niet
   geverifieerd is, dan gaat het om je eigen script; lees het scherm en ga verder als je akkoord bent.
3. In de Sheet staat nu het tabblad `Bestellingen`.

## 3. Publiceren als web-app

1. Klik op **Implementeren → Nieuwe implementatie** en kies als type **Web-app**.
2. **Uitvoeren als:** jezelf. **Wie heeft toegang:** iedereen (ook zonder Google-account).
3. Klik op **Implementeren** en kopieer het adres dat eindigt op `/exec`.
4. Open dat adres in een privévenster. Je moet "Dit adres ontvangt de bestellingen van Vlammetje." zien.

## 4. De site koppelen

Vul in [`config.js`](../config.js) in:

```js
formEndpoint: 'https://script.google.com/macros/s/…/exec',
formDienst: 'Google (Apps Script en Sheets)',
```

Vul daar ook `iban`, `begunstigde` en `minGift` in, gelijk aan het script, en zet `verkoopStatus: 'open'`.
Doe dan zelf een testbestelling: komt er een rij bij, krijg je beide mails en klopt het bevestigingsscherm?

## Goed om te weten

- **Script aangepast?** Kies **Implementeren → Implementaties beheren → bewerken → Nieuwe versie**.
  Zo blijft het adres hetzelfde. Alleen opslaan verandert de web-app niet.
- **Maillimiet:** een gewoon Google-account mag [100 ontvangers per dag](https://developers.google.com/apps-script/guides/services/quotas)
  mailen. Met melding en bevestiging is dat ongeveer 50 bestellingen per dag. Daarboven komen de rijen er nog bij.
- **Geen bevestigingsmail** bij een naam die op een link lijkt, na 3 mails per uur naar hetzelfde adres of 30 per uur in totaal.
- **Betalingen:** vink `Betaald` aan zodra de overschrijving met die mededeling binnen is.
- **Dubbele inzendingen** binnen tien minuten worden één keer opgeslagen.
- **Na de actie:** wis de Sheet en de bestelmails (ook in Verzonden), zoals de site belooft.
