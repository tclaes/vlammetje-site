# Vlammetje: logo en gebruiksgids

> Kort en praktisch: welk bestand je waarvoor gebruikt, en hoe het logo er goed uit blijft zien.

## 1. Het logo

**Idee:** een handgetekend huisje waarvan de muur als een arm om het vlammetje slaat. Een warme thuis is iemand die je vasthoudt.
Het puntje van de **j** in het woordmerk is een klein vlammetje.

| Versie | Bestand | Gebruik |
|---|---|---|
| **Staand** (symbool boven woord) | `opstelling/vlammetje-staand.svg` | totebag, affiche, social-postafbeelding |
| **Liggend** (symbool naast woord) | `opstelling/vlammetje-liggend.svg` | kop van de website, e-mail, smalle banners |
| **Symbool** | `symbool/vlammetje-symbool.svg` | profielfoto, sticker, stempel |
| **Symbool klein** | `symbool/vlammetje-symbool-klein.svg` | alles kleiner dan 40 px (eenvoudiger: dikker, zonder schouw) |
| **Woordmerk** | `woordmerk/vlammetje-woordmerk.svg` | waar het symbool al ergens anders staat |

Elke versie bestaat ook als:
`-donker` (crème + geel, voor een donkere achtergrond) · `-mono-3a2416` (één kleur bruin) · `-black` · `-white`.
Het symbool heeft daarnaast nog een rode versie (`-mono-c8401f`).

## 2. Vrije ruimte

Houd rond het logo een lege zone vrij van **1 × de hoogte van het schouwtje**. Die zone schaalt mee met het logo.

## 3. Minimale grootte

| Versie | Scherm | Druk |
|---|---|---|
| Liggend | 120 px breed | 30 mm breed |
| Staand | 80 px breed | 20 mm breed |
| Symbool | 40 px (daaronder: `symbool-klein`) | 8 mm |
| Favicon | 16 px: `web/favicon.ico` / `web/favicon.svg` | n.v.t. |

## 4. Kleuren

Alle kleuren komen uit de kleurpotloodtekening van Vlammetje.

| Naam | HEX | RGB | CMYK (benadering) | Gebruik |
|---|---|---|---|---|
| Haard (bruin) | `#3A2416` | 58 36 22 | 0 38 62 77 | huis, woordmerk, tekst |
| Oranje | `#EE8A2A` | 238 138 42 | 0 42 82 7 | vlam |
| Krijtgeel | `#F6D33C` | 246 211 60 | 0 14 76 4 | vlam op donker, accenten |
| Crème | `#FBEFDC` | 251 239 220 | 0 5 12 2 | huis/woord op donker, achtergrond |
| Vlamrood | `#C8401F` | 200 64 31 | 0 68 84 22 | eenkleurig alternatief, accent |
| Nacht | `#22140D` | 34 20 13 | 0 41 62 87 | donkere achtergrond |

De CMYK-waarden zijn omgerekend. Vraag de drukker om een proefdruk, of laat hem Pantone-kleuren voorstellen.

**Goede combinaties:** kleur op wit of crème · `-donker` op nacht · één kleur bruin op natuurlijk katoen.
**Contrast:** bruin op wit 14,5:1 · crème op nacht 15,7:1 · geel op nacht 12,2:1.
Oranje op wit is maar 2,5:1, dus gebruik oranje nooit voor tekst, alleen voor de vlam.

## 5. Lettertypes

- **Woordmerk:** gebaseerd op *Gaegu Bold* (SIL Open Font License, vrij te gebruiken in een logo). Het woord is omgezet naar
  vormen, dus je hoeft het lettertype niet te installeren. **Typ het woordmerk nooit zelf na.**
- **Website:** *Fraunces* voor titels en lopende tekst, *Gaegu* voor handgeschreven accenten (beide via Google Fonts, OFL).

## 6. Drukken op de totebag

| Techniek | Bestand |
|---|---|
| **DTF / full colour** | `druk/vlammetje-staand-20cm-kleur.png` (300 dpi, transparant) of de `.pdf` (vector) |
| **Zeefdruk, één kleur** | `druk/vlammetje-staand-20cm-1kleur-bruin.pdf` (vector) |
| Klein label | `druk/vlammetje-liggend-8cm-kleur.pdf` / `.png` |

De PDF's zijn vectorbestanden en dus op elke grootte scherp. Een andere grootte nodig? Exporteer opnieuw vanaf de SVG,
of vraag de drukker om de PDF te schalen.

## 7. Website

Kopieer de bestanden uit `web/` naar de root van de site en plak `web/head-snippet.html` in de `<head>`.
`favicon.svg` wordt in een donker browsertabblad vanzelf crème en geel.

## 8. Niet doen

Niet uitrekken of samendrukken · geen andere kleuren dan hierboven · niet draaien · geen schaduwen, randen of
verlopen toevoegen · de onderdelen van een opstelling niet verschuiven of anders schalen · niet op een drukke foto
zonder rustige achtergrond · het woordmerk niet natypen.

## 9. Bestanden opnieuw maken

`python3 logo/kit/bouw_kit.py` bouwt symbool, woordmerk en opstellingen opnieuw op uit de penseelstreken
(`logo/concepten/penseel.py`). Daarvoor zijn potrace, Google Chrome en Pillow nodig.
De presentatie staat in `presentatie/` (HTML + slides als PNG).

> Merkonderzoek: het logo is nieuw getekend, maar of het vrij is als merk, kan alleen een merkenonderzoek zeggen
> (Benelux-merkenregister). Doe dat vóór commercieel gebruik buiten deze actie.
