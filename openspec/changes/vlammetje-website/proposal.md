# Proposal

## Why

Voor De Warmste Week 2026 (VRT, thema **"een warme thuis"**, 216 projecten via het DWW Fonds van de Koning Boudewijnstichting) willen we een eigen actie opzetten rond een handgetekend personage: **Vlammetje**, een vlammetje dat zichzelf een knuffel geeft. Er is nog geen plek waar mensen Vlammetje leren kennen, begrijpen waarvoor de actie staat en later een totebag met het design kunnen bestellen. De uitzendweek valt in december 2026, dus de site moet er snel staan om nog voor die week bestellingen te kunnen verzamelen.

## What Changes

- Nieuwe statische website (Nederlandstalig, mobiel eerst) met Vlammetje als blikvanger.
- Een geanimeerde versie van de originele kleurpotloodtekening: Vlammetje ademt, flakkert, knuffelt zichzelf steviger en knippert met het oog, zonder dat de tekening hertekend wordt.
- Inhoud over de actie en De Warmste Week 2026: het thema "een warme thuis", waar de opbrengst naartoe gaat en een link naar de officiële actiepagina zodra de actie geregistreerd is.
- Een totebag-sectie met productinfo en een bestelformulier; de koper geeft een vrije gift ("hoe meer, hoe warmer") en betaalt via overschrijving of betaal-QR (geen online betaalprovider).
- Drie visuele concepten om uit te kiezen vóór de definitieve bouw (zie design.md).
- Naam en logo van De Warmste Week worden pas getoond nadat de actie geregistreerd is (de naam is een gedeponeerd merk); tot dan neutrale formulering.

## Capabilities

### New Capabilities

- `vlammetje-animatie`: hoe het personage Vlammetje op de site verschijnt en beweegt, inclusief interactie en toegankelijkheid (reduced motion).
- `actie-informatie`: de informatie over de actie, De Warmste Week en het goede doel die bezoekers te zien krijgen, inclusief regels rond merkgebruik.
- `totebag-bestelling`: het tonen van de totebag en het plaatsen van een bestelling met betaalinstructies.

### Modified Capabilities

_(geen: nieuw project)_

## Impact

- Nieuwe publieke repo `tclaes/vlammetje-site`, gehost via GitHub Pages.
- Assets: de tekening `vlammetje.png` (2032×4255, transparant) als bron; afgeleide webformaten in `assets/img/`.
- Externe afhankelijkheid: een Google Apps Script en Google Sheet van de organisator om bestellingen te ontvangen (geen eigen server).
- Persoonsgegevens van kopers (naam, e-mail, aantal) worden verwerkt → minimale privacyverklaring nodig.
