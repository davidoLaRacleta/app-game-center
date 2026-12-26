# Spec Delta

## ADDED Requirements

### Requirement: Volume réglable
Les réglages des parents MUST permettre de choisir le volume de tous les sons de l'app, sans jamais atteindre le silence, qui reste réservé au bouton son.

#### Scenario: Écouter le réglage
- **WHEN** le parent change le volume alors que le son est actif
- **THEN** une note est jouée au volume choisi

#### Scenario: Réglage avec le son coupé
- **WHEN** le parent change le volume alors que le son est coupé
- **THEN** le son reste coupé, les réglages le montrent et permettent de le rétablir

### Requirement: Volume conservé
L'app MUST conserver le volume sur l'appareil, de façon commune à tous les joueurs.

#### Scenario: Rechargement
- **WHEN** le parent choisit un volume, puis recharge l'app
- **THEN** les jeux utilisent ce volume

#### Scenario: Volume absent ou invalide
- **WHEN** les données conservées ne contiennent pas de volume valide
- **THEN** le volume maximal est utilisé et les autres données sont gardées
