# Tasks

## 1. Basis en assets

- [x] 1.1 Repo `tclaes/vlammetje-site` aanmaken en OpenSpec initialiseren; verifieer dat `openspec validate vlammetje-website` slaagt
- [x] 1.2 Tekening bijsnijden en exporteren naar `assets/img/vlammetje-800.webp` en `-1600.webp` (+ PNG-fallback); verifieer dat 800-versie < 250 kB is
- [x] 1.3 GitHub Pages inschakelen vanaf `main`; verifieer dat de publieke URL laadt

## 2. Concepten en keuze

- [x] 2.1 Drie conceptpagina's maken (Haardvuur, Krijtpapier, Tegen de kou) met gedeelde animatie in `concepts/`; verifieer in de browser op 375 px en desktop
- [ ] 2.2 Tom kiest een concept (of combinatie); keuze noteren in design.md

## 3. Vlammetje-animatie (definitief)

- [ ] 3.1 Animatiemodule (`vlammetje.css` + `vlammetje.js`) met ademen, flakkeren, gloed, knipperen; verifieer visueel 10 s zonder interactie
- [ ] 3.2 Knuffelinteractie via klik/tik/Enter/Spatie met vonkjes; verifieer met muis en toetsenbord
- [ ] 3.3 Reduced motion en alt-tekst; verifieer met emulatie `prefers-reduced-motion: reduce` en schermlezer-tekst

## 4. Inhoud en actie-informatie

- [ ] 4.1 Secties: hero, over Vlammetje, De Warmste Week 2026 "een warme thuis", hoe helpen; verifieer tekst op 320 px zonder horizontaal scrollen
- [ ] 4.2 `config.js` met registratievlag (`dwwActieUrl`): zonder URL geen officieel logo, met URL logo + link; verifieer beide toestanden
- [ ] 4.3 Contrastcontrole van alle tekst (≥ 4.5:1); verifieer met een contrastchecker

## 5. Totebag en bestellen

- [ ] 5.1 Totebag-sectie met mockup, prijs en verkoopstatus (binnenkort/open/gesloten); verifieer alle drie statussen via config
- [ ] 5.2 Bestelformulier met validatie, honeypot en formulierdienst; verifieer met een testbestelling dat de mail binnenkomt
- [ ] 5.3 Bevestigingsscherm met bedrag, IBAN, mededeling en Payconiq; verifieer dat de bedragen kloppen voor 1 en 3 stuks
- [ ] 5.4 Privacytekst bij het formulier; verifieer dat er geen cookies gezet worden (DevTools)

## 6. Oplevering

- [ ] 6.1 Lighthouse-run (mobiel) op de live URL: performance en toegankelijkheid ≥ 90
- [ ] 6.2 README met hoe config aanpassen en publiceren; verifieer door de stappen te volgen

## Workflow follow-up

- Na registratie op dewarmsteweek.be: `dwwActieUrl` invullen en het officiële logo toevoegen.
- Change archiveren na oplevering (`openspec archive vlammetje-website`).
