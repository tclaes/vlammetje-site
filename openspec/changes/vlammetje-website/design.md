# Design

## Context

- Bron: één handgetekende kleurpotloodtekening (`vlammetje.png`, 2032×4255, transparante achtergrond). Er bestaat ook een DTF-drukbestand (`vlammetje-dtf.pdf`) voor de totebag.
- De Warmste Week 2026 loopt van 18 tot 24 december in Mechelen (De Nekker), thema **"een warme thuis"**. VRT verkoopt dit jaar zelf een Vlammetjes-pin ("een haardvuur voor een warme thuis"): ons personage sluit daar mooi op aan, maar we kopiëren geen VRT-huisstijl.
- De actie is nog niet geregistreerd → geen officieel logo tot registratie (zie spec `actie-informatie`).
- Kleine vrijwilligersactie: geen budget voor hosting of backend, één beheerder (Tom).

## Goals / Non-Goals

**Goals:**
- Een warme, persoonlijke site die aanvoelt als de tekening zelf: handgemaakt, niet corporate.
- Animatie die de tekening tot leven brengt met enkel CSS/SVG, zonder hertekenen.
- Eén configuratiepunt voor verkoopstatus, minimumgift, IBAN, betaal-QR en registratie-URL.

**Non-Goals:**
- Geen webshop, voorraadbeheer of online betaling.
- Geen CMS; teksten worden in de HTML aangepast.
- Geen meertaligheid.

## Decisions

### 1. Statische site zonder build-stap
Gewone HTML + CSS + een klein JS-bestand, gehost op GitHub Pages op het eigen domein `vlammetje.tcla.be`.
_Alternatieven:_ Astro/Next.js (overkill voor één pagina), Netlify/Vercel (kan later, Pages volstaat en is gratis bij een publieke repo).

### 2. Animatie: de tekening bewegen in lagen, niet hertekenen
- **Ademen/knuffelen:** `transform: scale()` met `transform-origin` onderaan; zachte samendrukking in een lus van ~3,5 s.
- **Flakkeren:** SVG-filter `feTurbulence` + `feDisplacementMap` met geanimeerde `baseFrequency`, enkel toegepast op een gemaskerde kopie van de bovenste 35 % (de vlamtoppen), zodat gezicht en armen stil blijven.
- **Gloed:** radiale gradiënt achter Vlammetje die pulseert.
- **Oog knipperen:** een klein "ooglid" in de lichtgele kleur van de tekening dat over het oog schaalt, op willekeurige intervallen (3–7 s).
- **Vonkjes:** kleine CSS-deeltjes die opstijgen; bij klik een burst van vonkjes/hartjes + sterkere knuffel.
- **Reduced motion:** alle loops uit, statische gloed.
_Alternatieven:_ Lottie/After Effects (vereist hertekenen in vectoren, verliest de krijttextuur), sprite-sheet (vraagt meerdere getekende frames; kan later als Tom extra frames tekent, bv. zwaaiend Vlammetje).

### 3. Kleurpalet afgeleid van de tekening
| Token | Kleur | Gebruik |
|---|---|---|
| `--krijtgeel` | `#F6D33C` | accenten, knoppen |
| `--oranje` | `#EE8A2A` | titels, iconen |
| `--vlamrood` | `#D9452B` | highlights, links |
| `--papier` | `#FFF7EA` | lichte achtergrond |
| `--haard` | `#2B1A12` | donkere achtergrond / tekst |
Officiële DWW-kleuren worden niet nagebootst.

### 4. Drie visuele concepten (keuze door Tom)
1. **Haardvuur** – donkere, warme avondsfeer; Vlammetje gloeit als een haardvuur in een huisvormig kader. Rechtstreeks het thema "een warme thuis".
2. **Krijtpapier** – licht papier, handgeschreven titels, krabbels en kleurpotloodtexturen; speels en vrolijk, de totebag staat centraal.
3. **Tegen de kou** – een koude blauwe decembernacht met sneeuw; hoe verder je scrollt, hoe warmer de pagina kleurt dankzij Vlammetje.
Alle drie delen dezelfde animatie, inhoud en bestelflow; enkel de vormgeving verschilt. Na de keuze wordt het concept uitgewerkt.

**Keuze (Tom, 29 november 2026): een mix van 1 en 2** (`concepts/mix/`). Donkere haardvuur-hero met een getekend huisje dat meespeelt, daarna licht papier met post-its, een brief met stickers en de totebag weer bij het vuur. Na feedback: maximaal twee lettertypes (Fraunces en Gaegu).

### 5. Bestellingen in een eigen Google Sheet
**Keuze (Tom, 30 november 2026):** een Google Apps Script (`google-sheet/Code.gs`) als web-app, gekoppeld aan een eigen Sheet.
- De site post `application/x-www-form-urlencoded` (geen CORS-preflight, en Apps Script leest de velden rechtstreeks).
- Het antwoord geldt alleen als gelukt bij `success: true` (of `ok: true`), want Apps Script toont fouten als HTML-pagina met status 200.
- Het script controleert alles opnieuw, berekent de mededeling zelf, zet tekst die op een formule lijkt als gewone tekst weg en ontdubbelt tien minuten lang.
- IBAN, begunstigde en `MIN_GIFT` staan ook in het script, omdat het de bezoeker niet mag vertrouwen.
- Mails zijn bijzaak: eerst de rij, dan de melding en de bevestiging (max. 3 per adres en 30 per uur; Google laat 100 ontvangers per dag toe bij een gewoon account). De bevestiging bevat geen vrije opmerking en wordt niet gestuurd als de naam op een link lijkt.
Status `open` werkt enkel met een geldige minimumgift, geldig IBAN, begunstigde en een ontvangstkanaal; anders blijft de site op `binnenkort`, zodat er nooit een voorbeeldrekening getoond wordt. Zonder `formEndpoint` maar met `contactEmail` toont de site een e-mailstap.
_Alternatieven:_ Jotform (onzeker gedrag bij eigen formulier), Web3Forms of Formspree (alleen mails, geen overzicht van betalingen), ingebed formulier (verliest het ontwerp).

### 6. Configuratie in één bestand
`config.js` met `verkoopStatus`, `minGift`, `giftSuggesties`, `materiaal`, `formaat`, `iban`, `begunstigde`, `betaalApp`, `betaalQr`, `betaalLink`, `formEndpoint`, `formDienst`, `formExtraVelden`, `contactEmail`, `makers`, `dwwActieUrl`, `dwwLogo`.
De QR- en linkvelden heten neutraal omdat het merk Payconiq in 2026 wordt uitgefaseerd (opvolgers: Bancontact en Wero); ze vervullen de "Payconiq-QR indien beschikbaar" uit de spec.

### 7. Vormgeving en prestaties in de definitieve site
- Rode tekst gebruikt `#A93213` (donkerder dan het vlamrood) voor contrast op alle papierkleuren.
- Animaties en SVG-filters pauzeren buiten beeld; bij weinig geheugen of databesparing staan de filters uit.
- De conceptpagina's blijven bestaan onder `concepts/` met `noindex`.
- Lettertypes komen van Google Fonts; de privacytekst vermeldt dat. Zelf hosten kan later.
- Voor de mobiele snelheid laadt de lettertype-stylesheet niet-blokkerend en vraagt de browser de tekening op de getoonde grootte op.

### 8. Vrije gift in plaats van een vaste prijs
**Keuze (Tom, 30 november 2026):** geen vaste prijs maar een vrije gift, met de oproep "hoe meer, hoe warmer".
- Eén bedrag voor de hele bestelling. Het minimum is `minGift` × aantal (standaard € 1, zodat een overschrijving mogelijk blijft).
- Voorgestelde bedragen (`giftSuggesties`, standaard 10, 15 en 25) zijn knoppen die het bedragveld invullen; niets is vooraf geselecteerd.
- Tekstveld met `inputmode="decimal"` in plaats van `type="number"`, zodat `12,50` altijd werkt. Boven € 10.000 vraagt de site om het bedrag na te kijken.
- De warmtemeter telt vier niveaus, afgeleid van de voorgestelde bedragen.

### 9. Geen leveroptie
**Keuze (Tom, 30 november 2026):** kleinschalige actie, dus geen keuze tussen ophalen en leveren. De site en de bevestigingsmail zeggen dat dit persoonlijk wordt afgesproken.

## Risks / Trade-offs

- [SVG-displacementfilter kan zwaar zijn op oudere telefoons] → filter enkel op de vlamtoppen, beperkte resolutie, en uit bij reduced motion of laag vermogen.
- [Merkgebruik zonder registratie] → neutrale formulering tot `dwwActieUrl` ingevuld is.
- [Gift lager dan de drukkosten] → `minGift` verhogen.
- [Spam via formulier] → honeypot-veld, controle in het script en begrensde bevestigingsmails.
- [Handmatige betalingsopvolging] → mededeling met naam maakt matchen eenvoudig; volstaat voor een kleine oplage.

## Migration Plan

Nieuw project: push naar `main`, GitHub Pages publiceert vanaf `main` op `https://vlammetje.tcla.be` (CNAME-record bij Vimexx, `CNAME`-bestand in de repo). Terugdraaien = vorige commit terugzetten.

## Open Questions

- Materiaal/formaat van de tas, en of `minGift` de drukkosten moet dekken.
- IBAN/begunstigde, het adres van de web-app en eventuele betaal-QR.
- Klopt "100 % van de opbrengst" (omzet of winst na drukkosten)? Nakijken bij de actievoorwaarden.
- Foto of mockup van de echte totebag zodra die gedrukt is.
