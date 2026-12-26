# Proposal

## Why

Le projet est vide. Avant de créer le memory musical, il faut un socle qui prouve les points les plus risqués : lancer et quitter un jeu Phaser depuis Angular sans rien laisser derrière lui, et jouer un son sur l'iPad. Référence : `docs/SPEC.md`, étape 1.

## What Changes

- Devcontainer : port 4200 accessible depuis l'iPad et navigateurs de test installés.
- Nouveau projet Angular strict dans `angular/`, avec les routes d'accueil et de jeu.
- Contrat commun à tous les jeux, avec les modes déclarés par chaque jeu, et registre des jeux.
- Écran de jeu commun : chargement à la demande, boutons maison et son, pause automatique, écran de fin simple, nettoyage complet à la sortie.
- Audio minimal : une note douce, la coupure du son et la reprise après une mise en veille.
- Jeu factice temporaire pour valider l'ensemble, retiré quand le mode A existera.
- Tests unitaires, tests de bout en bout (Chromium et WebKit au format iPad) et README.

Hors de ce change : profils, sauvegarde, écran de choix du mode et du niveau, étoiles sur l'accueil, gamme complète, réglages parents et PWA. En attendant l'étape 2, l'accueil lance le premier mode en niveau facile.

## Capabilities

### New Capabilities
- `game-hosting`: lister les jeux disponibles, puis lancer, mettre en pause, terminer et quitter un jeu sans laisser de ressource active.
- `game-audio`: jouer des sons doux après un geste du joueur, les couper et les rétablir après une interruption.

### Modified Capabilities

Aucune.

## Impact

- **Nouveau code :** `angular/`.
- **Modifié :** `.devcontainer/devcontainer.json`. Le conteneur doit être reconstruit : il tourne sous Node 20 et Angular 22 exige Node 24.15 ou plus récent dans la branche 24.
- **Dépendances :** Angular 22.3, Phaser 4.3, Playwright (développement).
- **Réseau :** pendant le développement, l'app est visible par les appareils du même réseau local.
