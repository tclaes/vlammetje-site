# Spec Delta

## Purpose

Laat bezoekers de Vlammetje-totebag bekijken en bestellen, met duidelijke betaalinstructies via overschrijving of Payconiq, zonder online betaalprovider.

## ADDED Requirements

### Requirement: Productpresentatie
De site SHALL de totebag tonen met het Vlammetje-design, de prijs, het materiaal/formaat en de vermelding dat de opbrengst naar De Warmste Week gaat.

#### Scenario: Bezoeker bekijkt de totebag
- **WHEN** een bezoeker de totebag-sectie opent
- **THEN** ziet die een beeld van de totebag, de prijs en wat er met de opbrengst gebeurt

### Requirement: Verkoopstatus
De site SHALL een verkoopstatus hebben: "binnenkort", "open" of "gesloten". Het bestelformulier MUST enkel actief zijn in status "open".

#### Scenario: Verkoop nog niet gestart
- **WHEN** de status "binnenkort" is
- **THEN** toont de site de totebag met de melding dat bestellen binnenkort kan, zonder actief formulier

#### Scenario: Verkoop gesloten
- **WHEN** de status "gesloten" is
- **THEN** toont de site een bedankboodschap en is bestellen niet meer mogelijk

### Requirement: Bestelformulier
In status "open" SHALL de site een formulier aanbieden met naam, e-mail, aantal (1–10), afhaal- of levervoorkeur en optionele opmerking. Verplichte velden MUST gevalideerd worden voor verzenden.

#### Scenario: Geldige bestelling
- **WHEN** een bezoeker het formulier correct invult en verzendt
- **THEN** wordt de bestelling ontvangen door de organisatoren en ziet de bezoeker een bevestiging met het totaalbedrag en de betaalinstructies

#### Scenario: Ontbrekend e-mailadres
- **WHEN** een bezoeker verzendt zonder geldig e-mailadres
- **THEN** wordt niets verzonden en ziet de bezoeker bij het veld een duidelijke foutmelding

### Requirement: Betaalinstructies
Na een bestelling SHALL de site tonen hoe te betalen: IBAN met begunstigde en een mededeling met naam van de koper, en een Payconiq-QR indien beschikbaar. De site MUST zelf geen betaalgegevens van kopers verwerken.

#### Scenario: Bevestigingsscherm
- **WHEN** de bestelling verzonden is
- **THEN** toont het bevestigingsscherm het te betalen bedrag, het IBAN en de mededeling

### Requirement: Privacy
De site MUST vermelden welke gegevens bij een bestelling verzameld worden, waarvoor en hoelang, en MUST geen tracking-cookies plaatsen.

#### Scenario: Bezoeker leest privacy-info
- **WHEN** een bezoeker het bestelformulier bekijkt
- **THEN** is er een link of tekst die uitlegt welke gegevens bewaard worden en dat ze na de actie verwijderd worden
