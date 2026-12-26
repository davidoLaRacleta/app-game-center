# Spec Delta

## ADDED Requirements

### Requirement: Célébration de fin de partie
L'écran de fin MUST fêter chaque partie terminée avec une animation de confettis, identique quel que soit le nombre d'étoiles.

#### Scenario: Partie terminée
- **WHEN** l'écran de fin s'affiche
- **THEN** des confettis tombent quelques secondes, et les boutons rejouer et accueil restent visibles et utilisables

#### Scenario: Mouvements réduits
- **WHEN** l'appareil demande de réduire les animations
- **THEN** l'écran de fin s'affiche sans confettis

### Requirement: Retour visuel à l'appui
Les tuiles, cartes et boutons de l'interface MUST montrer aussitôt qu'ils sont appuyés, y compris au toucher.

#### Scenario: Appui sur une tuile
- **WHEN** le joueur pose le doigt sur une tuile
- **THEN** elle s'enfonce légèrement tant que le doigt reste posé, ou change d'aspect sans mouvement si les animations sont réduites
