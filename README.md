# Vlammetje 🔥

Website voor de Vlammetje-actie ten voordele van De Warmste Week 2026 (thema: *een warme thuis*).
De tekening toont twee vlammetjes die elkaar een knuffel geven, speciaal voor De Warmste Week getekend door Merel; de totebags dragen die tekening. Totebags bestel je niet via de site: de pagina legt uit dat mensen er rechtstreeks een vragen.

Gewone HTML, CSS en JavaScript, zonder build-stap. Gehost op GitHub Pages: <https://vlammetje.tcla.be>

## Instellingen aanpassen: `config.js`

Alles wat verandert, staat in [`config.js`](config.js). **Dat bestand is openbaar**, zet er niets geheims in.

| Instelling | Wat |
|---|---|
| `materiaal`, `formaat` | tekst bij de totebag (leeg = "volgt") |
| `contactEmail` | openbaar contactadres bij "Zo kom je aan een totebag" en onderaan |
| `makers` | "Een actie van …" onderaan |
| `dwwActieUrl`, `dwwLogo` | **pas na registratie** bij De Warmste Week |

Teksten pas je aan in [`index.html`](index.html).

## Na registratie bij De Warmste Week

De naam is een geregistreerd merk. Vul pas na registratie `dwwActieUrl` in, zet het officiële logo in `assets/img/`
en verwijs ernaar met `dwwLogo`. Controleer dan ook de actievoorwaarden, onder meer wat "de opbrengst" betekent
(de site zegt dat 100 % van de opbrengst naar het fonds gaat).

## Lokaal bekijken

```bash
python3 -m http.server 8791
```

Open daarna <http://localhost:8791/>. Zie je een oude `config.js`, herlaad dan zonder cache (Cmd+Shift+R).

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
| `assets/` | stijl, animatie (`vlammetje.*`), `site.js` en de tekening |
| `logo/kit/` | logo, favicons en drukbestanden, met [gebruiksgids](logo/kit/README.md) |
| `concepts/` | de eerdere ontwerpvoorstellen (niet geïndexeerd door zoekmachines) |
| `openspec/changes/vlammetje-website/` | specificatie en takenlijst |
| `tests/` | automatische controles |
