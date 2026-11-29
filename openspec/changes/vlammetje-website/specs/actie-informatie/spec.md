# Spec Delta

## Purpose

Bepaalt welke informatie bezoekers krijgen over de Vlammetje-actie, De Warmste Week 2026 en het goede doel, en onder welke voorwaarden naam en logo van De Warmste Week gebruikt worden.

## ADDED Requirements

### Requirement: Uitleg van de actie
De site SHALL in enkele zinnen uitleggen wie Vlammetje is, dat de opbrengst van de totebags volledig naar De Warmste Week gaat en hoe bezoekers kunnen helpen.

#### Scenario: Nieuwe bezoeker
- **WHEN** een bezoeker de homepagina doorscrollt
- **THEN** vindt die een sectie die uitlegt wat de actie is en waar het geld naartoe gaat

### Requirement: Thema van De Warmste Week 2026
De site SHALL het thema "een warme thuis" toelichten en vermelden dat de opbrengst naar het DWW Fonds gaat dat projecten rond een warme, veilige thuis steunt.

#### Scenario: Bezoeker wil weten waarvoor
- **WHEN** een bezoeker de sectie over het goede doel leest
- **THEN** ziet die het thema "een warme thuis" en een link naar de officiële website van De Warmste Week

### Requirement: Merkgebruik afhankelijk van registratie
De site MUST naam en logo van De Warmste Week enkel als officieel label tonen wanneer de actie geregistreerd is. Zolang dat niet zo is, MUST de site neutraal formuleren ("ten voordele van De Warmste Week") zonder officieel logo.

#### Scenario: Actie nog niet geregistreerd
- **WHEN** de site gepubliceerd wordt zonder registratie
- **THEN** staat er geen officieel logo van De Warmste Week op de site

#### Scenario: Actie geregistreerd
- **WHEN** de actie geregistreerd is en de actie-URL ingesteld is
- **THEN** toont de site het officiële logo en een link naar de actiepagina

### Requirement: Nederlandstalig en mobiel eerst
De site SHALL volledig in het Nederlands zijn en bruikbaar zijn vanaf 320 px schermbreedte zonder horizontaal scrollen.

#### Scenario: Kleine smartphone
- **WHEN** de site bekeken wordt op 320 px breedte
- **THEN** is alle inhoud leesbaar en is er geen horizontale scrollbalk

### Requirement: Toegankelijk kleurgebruik
Tekst MUST een contrast van minstens 4.5:1 hebben met zijn achtergrond (WCAG AA).

#### Scenario: Contrastcontrole
- **WHEN** de pagina met een contrastchecker gecontroleerd wordt
- **THEN** voldoet alle lopende tekst aan 4.5:1
