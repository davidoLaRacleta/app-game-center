# game-audio Specification

## Purpose

Fournit à tous les jeux des sons doux et fiables sur l'iPad, que le joueur peut couper à tout moment et qui reviennent après une interruption.

## Requirements

### Requirement: Son après un geste
L'app MUST activer le son lors d'un geste du joueur et MUST NOT tenter d'en jouer avant.

#### Scenario: Premier toucher
- **WHEN** le joueur touche un élément sonore d'un jeu
- **THEN** la note est audible, y compris dans Safari sur iPad

### Requirement: Notes douces
Chaque note MUST commencer et se terminer progressivement, sans clic audible.

#### Scenario: Note isolée
- **WHEN** un jeu joue une note
- **THEN** son volume monte depuis le silence et y revient avant l'arrêt

#### Scenario: Appuis rapides
- **WHEN** le joueur déclenche de nombreuses notes très vite ou à plusieurs doigts
- **THEN** les notes ne saturent pas et le jeu continue de réagir

### Requirement: Coupure du son
Le bouton son MUST couper ou rétablir tous les sons immédiatement et montrer l'état actuel par son icône.

#### Scenario: Couper le son
- **WHEN** le joueur active le bouton son pendant qu'une note joue
- **THEN** le silence est immédiat et l'icône indique que le son est coupé

#### Scenario: Changer d'écran avec le son coupé
- **WHEN** le joueur coupe le son, quitte le jeu et en lance un autre sans recharger l'app
- **THEN** le son reste coupé

### Requirement: Reprise après interruption
Après une mise en veille ou un changement d'app, le son MUST fonctionner de nouveau au plus tard au premier geste du joueur.

#### Scenario: Retour de veille
- **WHEN** l'iPad sort de veille et que le joueur touche un élément sonore
- **THEN** la note est audible sans recharger l'app

### Requirement: Silence à la sortie
Quitter un jeu MUST arrêter tous les sons que ce jeu a déclenchés ou programmés.

#### Scenario: Sortie pendant une note
- **WHEN** le joueur quitte le jeu pendant qu'une note joue
- **THEN** la note s'arrête et aucun son programmé par ce jeu ne se déclenche ensuite

### Requirement: Coupure du son conservée
L'app MUST conserver la coupure du son sur l'appareil, de façon commune à tous les joueurs.

#### Scenario: Rechargement avec le son coupé
- **WHEN** le joueur coupe le son, recharge l'app et lance un jeu
- **THEN** le son reste coupé et l'icône l'indique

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
