# Spec Delta

## Purpose

Laat bezoekers de Vlammetje-totebag bekijken en bestellen voor een vrije gift, met duidelijke betaalinstructies via overschrijving of een betaal-QR, zonder online betaalprovider.

## ADDED Requirements

### Requirement: Productpresentatie
De site SHALL de totebag tonen met het Vlammetje-design, de vermelding "vrije gift", het materiaal/formaat en de vermelding dat de opbrengst naar De Warmste Week gaat.

#### Scenario: Bezoeker bekijkt de totebag
- **WHEN** een bezoeker de totebag-sectie opent
- **THEN** ziet die een beeld van de totebag, dat die zelf het bedrag kiest en wat er met de opbrengst gebeurt

### Requirement: Vrije gift
De koper SHALL zelf het bedrag van de gift voor de hele bestelling kiezen, via voorgestelde bedragen of een eigen bedrag (komma of punt als decimaalteken). Het bedrag MUST minstens het ingestelde minimum per totebag maal het aantal zijn.

#### Scenario: Voorgesteld bedrag kiezen
- **WHEN** een bezoeker een voorgesteld bedrag aanklikt
- **THEN** staat dat bedrag in het bedragveld en kan de bezoeker het nog aanpassen

#### Scenario: Te laag of onleesbaar bedrag
- **WHEN** een bezoeker verzendt met een leeg, onleesbaar of te laag bedrag
- **THEN** wordt niets verzonden en ziet de bezoeker bij het veld wat er moet veranderen

### Requirement: Oproep "hoe meer, hoe warmer"
Zolang de verkoop niet gesloten is, SHALL de site bezoekers oproepen om te geven met de boodschap dat meer geven meer warmte betekent. Tijdens het invullen SHALL een warmtemeter meegroeien met het bedrag, zonder een bedrag te verplichten of vooraf te selecteren.

#### Scenario: Bezoeker verhoogt de gift
- **WHEN** een bezoeker een hoger bedrag kiest
- **THEN** toont de warmtemeter meer warmte met een bijpassende boodschap

#### Scenario: Verkoop gesloten
- **WHEN** de status "gesloten" is
- **THEN** is de oproep om te geven niet meer zichtbaar

### Requirement: Verkoopstatus
De site SHALL een verkoopstatus hebben: "binnenkort", "open" of "gesloten". Het bestelformulier MUST enkel actief zijn in status "open".

#### Scenario: Verkoop nog niet gestart
- **WHEN** de status "binnenkort" is
- **THEN** toont de site de totebag met de melding dat bestellen binnenkort kan, zonder actief formulier

#### Scenario: Verkoop gesloten
- **WHEN** de status "gesloten" is
- **THEN** toont de site een bedankboodschap en is bestellen niet meer mogelijk

### Requirement: Bestelformulier
In status "open" SHALL de site een formulier aanbieden met naam, e-mail, aantal (1–10), het bedrag van de gift en optionele opmerking. De site SHALL geen leveroptie aanbieden en vermelden dat persoonlijk wordt afgesproken hoe de koper de totebag krijgt. Verplichte velden MUST gevalideerd worden voor verzenden.

#### Scenario: Geldige bestelling
- **WHEN** een bezoeker het formulier correct invult en verzendt
- **THEN** wordt de bestelling ontvangen door de organisatoren en ziet de bezoeker een bevestiging met het gekozen bedrag en de betaalinstructies

#### Scenario: Ontbrekend e-mailadres
- **WHEN** een bezoeker verzendt zonder geldig e-mailadres
- **THEN** wordt niets verzonden en ziet de bezoeker bij het veld een duidelijke foutmelding

### Requirement: Ontvangst in een eigen spreadsheet
Bestellingen SHALL via een eigen script als rij in een spreadsheet van de organisator komen, met een aanvinkvak "Betaald", en de organisator SHALL een melding per mail krijgen. Het script MUST elke bestelling zelf opnieuw controleren, ingevoerde tekst nooit als formule laten uitvoeren en dezelfde bestelling binnen tien minuten maar één keer opslaan.

#### Scenario: Geldige bestelling komt binnen
- **WHEN** het script een geldige bestelling ontvangt
- **THEN** staat er één nieuwe rij met de gegevens en de mededeling, en gaat er een melding naar de organisator

#### Scenario: Ongeldige of dubbele inzending
- **WHEN** het script een ongeldige bestelling of dezelfde bestelling opnieuw ontvangt
- **THEN** komt er geen nieuwe rij bij

### Requirement: Bevestiging per mail
Het script SHALL de koper zo mogelijk een mail sturen met bedrag, rekening, begunstigde en mededeling. Een mislukte of overgeslagen mail MUST de bestelling niet tegenhouden, en het aantal mails per adres en per uur MUST begrensd zijn.

#### Scenario: Mail verstuurd
- **WHEN** de bevestigingsmail verstuurd is
- **THEN** meldt het bevestigingsscherm dat de gegevens ook per mail zijn gestuurd

#### Scenario: Dagelijkse maillimiet bereikt
- **WHEN** er geen mails meer verstuurd kunnen worden
- **THEN** wordt de bestelling toch opgeslagen en ziet de koper de betaalgegevens op het scherm

### Requirement: Geen valse bevestiging
De site MUST een bestelling alleen als ontvangen tonen wanneer de ontvanger dat uitdrukkelijk bevestigt.

#### Scenario: Onverwacht antwoord
- **WHEN** de ontvanger een foutpagina of een antwoord zonder bevestiging terugstuurt
- **THEN** ziet de bezoeker dat versturen niet lukte en blijven de ingevulde gegevens staan

### Requirement: Betaalinstructies
Na een bestelling SHALL de site tonen hoe te betalen: IBAN met begunstigde en een mededeling met naam van de koper, en een Payconiq-QR indien beschikbaar. De site MUST zelf geen betaalgegevens van kopers verwerken.

#### Scenario: Bevestigingsscherm
- **WHEN** de bestelling verzonden is
- **THEN** toont het bevestigingsscherm het te betalen bedrag, het IBAN en de mededeling

### Requirement: Privacy
De site MUST vermelden welke gegevens bij een bestelling verzameld worden, waarvoor en hoelang, en MUST geen tracking-cookies plaatsen. De uitleg SHALL onopvallend en dichtgeklapt helemaal onderaan in de footer staan, met bij het formulier een kleine link ernaartoe.

#### Scenario: Bezoeker leest privacy-info
- **WHEN** een bezoeker het bestelformulier bekijkt
- **THEN** is er een link of tekst die uitlegt welke gegevens bewaard worden en dat ze na de actie verwijderd worden
