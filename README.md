# Vlammetje 🔥

Website voor de Vlammetje-actie ten voordele van De Warmste Week 2026 (thema: *een warme thuis*).
Vlammetje is een vlammetje dat zichzelf een knuffel geeft, speciaal voor De Warmste Week getekend door Merel; de totebags dragen die tekening.

Gewone HTML, CSS en JavaScript, zonder build-stap. Gehost op GitHub Pages: <https://vlammetje.tcla.be>

## Instellingen aanpassen: `config.js`

Alles wat verandert, staat in [`config.js`](config.js). **Dat bestand is openbaar**, zet er niets geheims in.

| Instelling | Wat |
|---|---|
| `verkoopStatus` | `'binnenkort'`, `'open'` of `'gesloten'` |
| `minGift` | vrije gift: laagste bedrag in euro per totebag, met een punt: `7.5` (standaard `1`) |
| `giftSuggesties` | knoppen met voorgestelde bedragen voor de hele bestelling; `[]` = geen knoppen |
| `materiaal`, `formaat` | tekst bij de totebag (leeg = "volgt") |
| `iban`, `begunstigde` | rekening waarop kopers betalen |
| `betaalApp`, `betaalQr`, `betaalLink` | optioneel: QR-afbeelding of betaallink op het bevestigingsscherm |
| `formEndpoint`, `formDienst`, `formExtraVelden` | adres dat de bestellingen ontvangt ([Google Sheet](google-sheet/README.md)) |
| `contactEmail` | openbaar contactadres; zonder `formEndpoint` bestellen mensen via e-mail |
| `makers` | "Een actie van …" onderaan |
| `dwwActieUrl`, `dwwLogo` | **pas na registratie** bij De Warmste Week |

Teksten pas je aan in [`index.html`](index.html).

## De verkoop openzetten

1. Zet het bestelscript in je eigen Google-account: volg [`google-sheet/README.md`](google-sheet/README.md).
2. Vul in `config.js` `iban`, `begunstigde`, `formEndpoint` (het `/exec`-adres) en `formDienst` in.
   Kijk of `minGift` je drukkosten moet dekken, en zet dezelfde waarde in het script.
3. Zet `verkoopStatus: 'open'`.
4. Test lokaal, publiceer, en **doe zelf een testbestelling**: komt er een rij en een mail, en klopt het bevestigingsscherm?

Een andere formulierdienst kan ook, zolang die `{"success": true}` of `{"ok": true}` terugstuurt (bv. Web3Forms of Formspree).

Ontbreekt er iets of is het IBAN ongeldig, dan blijft de site bewust op "binnenkort".
De browserconsole zegt wat er ontbreekt.

Sluiten: `verkoopStatus: 'gesloten'`. Wis na de actie de bestelgegevens (Sheet en mailbox), zoals de site belooft.

## Na registratie bij De Warmste Week

De naam is een geregistreerd merk. Vul pas na registratie `dwwActieUrl` in, zet het officiële logo in `assets/img/`
en verwijs ernaar met `dwwLogo`. Controleer dan ook de actievoorwaarden, onder meer wat "de opbrengst" betekent
(de site zegt dat 100 % van de opbrengst naar het fonds gaat).

## Lokaal bekijken

```bash
python3 -m http.server 8791
```

Open daarna <http://localhost:8791/>. Zie je een oude `config.js`, herlaad dan zonder cache (Cmd+Shift+R).
Deze testserver kan geen formulieren ontvangen; bestellingen gaan naar je Google Sheet.

## Testen

Vereist Node 20 of nieuwer en Google Chrome (ander pad: zet `CHROME=/pad/naar/chrome`).

```bash
node --test tests/*.test.js
```

## Publiceren

Wat op de branch `main` staat, is binnen ongeveer een minuut live.

```bash
git add -A
```

```bash
git commit -m "Instellingen bijgewerkt"
```

```bash
git push
```

GitHub Pages bewaart bestanden tot 10 minuten in de cache; even wachten of hard herladen.
Iets terugdraaien: `git revert HEAD` en opnieuw pushen.

## Mappen

| Map | Inhoud |
|---|---|
| `assets/` | stijl, animatie (`vlammetje.*`), bestelflow (`bestel-logica.js`, `site.js`) en de tekening |
| `google-sheet/` | script dat bestellingen in je Sheet zet |
| `logo/kit/` | logo, favicons en drukbestanden, met [gebruiksgids](logo/kit/README.md) |
| `concepts/` | de eerdere ontwerpvoorstellen (niet geïndexeerd door zoekmachines) |
| `openspec/changes/vlammetje-website/` | specificatie en takenlijst |
| `tests/` | automatische controles |
