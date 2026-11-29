# Spec Delta

## Purpose

Bepaalt hoe het handgetekende personage Vlammetje op de website verschijnt en beweegt, zodat het de warmte van de actie uitstraalt zonder de originele tekening te vervangen.

## ADDED Requirements

### Requirement: Originele tekening blijft herkenbaar
De site SHALL Vlammetje tonen op basis van de originele kleurpotloodtekening (lijnen, textuur en kleuren ongewijzigd). Animatie MUST de tekening vervormen of bewegen, niet hertekenen.

#### Scenario: Bezoeker opent de homepagina
- **WHEN** een bezoeker de homepagina opent
- **THEN** is Vlammetje zichtbaar boven de vouw met de kleurpotloodtextuur van de originele tekening

### Requirement: Rustanimatie
Vlammetje SHALL in rust continu en subtiel bewegen: ademen (lichte samendrukking alsof het zichzelf knuffelt), flakkerende vlamtoppen, een warme gloed die pulseert en af en toe een knipperend oog.

#### Scenario: Pagina staat open zonder interactie
- **WHEN** de pagina minstens 10 seconden openstaat zonder interactie
- **THEN** zijn ademen, flakkeren en gloed zichtbaar en heeft het oog minstens één keer geknipperd

### Requirement: Knuffelinteractie
Vlammetje SHALL reageren op aanraken, klikken of toetsenbordactivatie met een "warme knuffel": het knuffelt zichzelf kort steviger en laat vonkjes of hartjes opstijgen.

#### Scenario: Bezoeker tikt op Vlammetje
- **WHEN** een bezoeker op Vlammetje tikt of klikt
- **THEN** speelt binnen 100 ms de knuffelanimatie af en keert Vlammetje daarna terug naar rust

#### Scenario: Toetsenbordgebruiker
- **WHEN** een toetsenbordgebruiker Vlammetje focust en Enter of Spatie indrukt
- **THEN** speelt dezelfde knuffelanimatie af

### Requirement: Respect voor verminderde beweging
De site MUST de systeeminstelling "verminder beweging" respecteren.

#### Scenario: Reduced motion staat aan
- **WHEN** de bezoeker `prefers-reduced-motion: reduce` heeft ingesteld
- **THEN** toont de site Vlammetje stilstaand met een statische gloed en zonder opstijgende deeltjes

### Requirement: Toegankelijke beschrijving
Vlammetje MUST een tekstalternatief hebben dat het personage beschrijft.

#### Scenario: Schermlezer
- **WHEN** een schermlezer de afbeelding voorleest
- **THEN** hoort de gebruiker een beschrijving zoals "Vlammetje, een geel-oranje vlammetje dat zichzelf een knuffel geeft"

### Requirement: Lichte en vlotte animatie
De animatie MUST vlot draaien op een middelmatige smartphone en de laadtijd beperkt houden.

#### Scenario: Mobiele bezoeker op 4G
- **WHEN** de homepagina laadt op een mobiel toestel
- **THEN** is de tekening kleiner dan 250 kB en blijft de animatie zonder merkbaar haperen lopen
