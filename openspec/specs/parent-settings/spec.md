# parent-settings Specification

## Purpose

Permet aux parents de gérer les joueurs et le son de l'app, sans qu'un jeune enfant puisse ouvrir les réglages ou effacer des étoiles par accident.

## Requirements

### Requirement: Accès par appui maintenu
Le choix du joueur MUST proposer un bouton de réglages d'au moins 64 px, qui ouvre les réglages seulement après un appui maintenu de 3 secondes, au doigt, à la souris ou au clavier.

#### Scenario: Appui maintenu
- **WHEN** le parent maintient le bouton pendant 3 secondes
- **THEN** le bouton montre la progression de l'appui, puis les réglages s'ouvrent

#### Scenario: Appui trop court
- **WHEN** le bouton est relâché, ou le doigt en sort, avant 3 secondes
- **THEN** rien ne s'ouvre et la progression revient à zéro

#### Scenario: Adresse ouverte directement
- **WHEN** l'adresse des réglages est ouverte ou rechargée sans appui maintenu
- **THEN** le choix du joueur s'affiche

### Requirement: Suppression d'un joueur
Les réglages MUST permettre de supprimer un joueur et toutes ses étoiles, sans modifier les autres joueurs.

#### Scenario: Joueur supprimé
- **WHEN** le parent supprime un joueur et confirme
- **THEN** ce joueur disparaît des réglages et du choix du joueur, y compris après un rechargement

#### Scenario: Dernier joueur supprimé
- **WHEN** le parent supprime le seul joueur
- **THEN** le choix du joueur ne propose plus que la création et l'accès aux réglages

### Requirement: Remise à zéro des étoiles
Les réglages MUST permettre de remettre à zéro les étoiles d'un joueur, en gardant son nom, son avatar et les étoiles des autres joueurs.

#### Scenario: Étoiles remises à zéro
- **WHEN** le parent remet à zéro les étoiles d'un joueur et confirme
- **THEN** ce joueur n'a plus d'étoile dans aucun jeu, y compris après un rechargement

#### Scenario: Joueur sans étoile
- **WHEN** un joueur n'a aucune étoile
- **THEN** la remise à zéro n'est pas proposée pour lui

### Requirement: Confirmation avant d'effacer
Toute suppression ou remise à zéro MUST demander une confirmation qui nomme le joueur et l'action, avec l'annulation comme choix par défaut.

#### Scenario: Annulation
- **WHEN** le parent annule ou appuie sur Échap
- **THEN** rien n'est effacé et les réglages restent ouverts

### Requirement: Réglages utilisables avec chaque commande
Les réglages MUST être entièrement utilisables à la souris, au toucher et au clavier, avec un bouton de retour visible équivalent à la touche Échap.

#### Scenario: Quitter les réglages
- **WHEN** le parent active le bouton de retour ou appuie sur Échap sans confirmation ouverte
- **THEN** le choix du joueur s'affiche
