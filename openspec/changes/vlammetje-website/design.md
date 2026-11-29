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
- Eén configuratiepunt voor verkoopstatus, prijs, IBAN, Payconiq en registratie-URL.

**Non-Goals:**
- Geen webshop, voorraadbeheer of online betaling.
- Geen CMS; teksten worden in de HTML aangepast.
- Geen meertaligheid.

## Decisions

### 1. Statische site zonder build-stap
Gewone HTML + CSS + een klein JS-bestand, gehost op GitHub Pages.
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

### 5. Bestellingen via formulierdienst
Formulier post naar een gratis formulierdienst (bv. Formspree of Web3Forms) die mails naar Tom stuurt; fallback `mailto:`. Bevestiging en betaalinstructies worden client-side getoond op basis van de config.
_Alternatieven:_ Google Form ingebed (minder mooi, wel gratis export naar Sheets — goed alternatief als Tom een spreadsheet wil), Netlify Forms (vereist Netlify-hosting).

### 6. Configuratie in één bestand
`config.js` met `verkoopStatus`, `prijs`, `iban`, `begunstigde`, `payconiqUrl`, `dwwActieUrl`, `formEndpoint`. Een ingevulde `dwwActieUrl` zet het officiële label aan.

## Risks / Trade-offs

- [SVG-displacementfilter kan zwaar zijn op oudere telefoons] → filter enkel op de vlamtoppen, beperkte resolutie, en uit bij reduced motion of laag vermogen.
- [Merkgebruik zonder registratie] → neutrale formulering tot `dwwActieUrl` ingevuld is.
- [Spam via formulier] → honeypot-veld + limiet van de formulierdienst.
- [Handmatige betalingsopvolging] → mededeling met naam maakt matchen eenvoudig; volstaat voor een kleine oplage.

## Migration Plan

Nieuw project: push naar `main`, GitHub Pages publiceert vanaf `main`. Terugdraaien = vorige commit terugzetten.

## Open Questions

- Prijs per totebag en materiaal/kleur van de tas (beïnvloedt enkel inhoud/config).
- IBAN/begunstigde en eventuele Payconiq-link.
- Eigen domeinnaam of `tclaes.github.io/vlammetje-site`.
- Foto of mockup van de echte totebag zodra die gedrukt is.
