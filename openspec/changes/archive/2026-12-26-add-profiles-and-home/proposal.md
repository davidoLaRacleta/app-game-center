# Proposal

## Why

Les deux enfants partagent le même iPad : chacun doit retrouver ses propres étoiles, et choisir seul son jeu, son mode et son niveau. Aujourd'hui, l'accueil lance toujours le premier mode en facile et rien n'est conservé. Référence : `docs/SPEC.md`, étape 2.

## What Changes

- Écran de choix du joueur à l'ouverture de l'app, et création d'un profil avec un nom et un avatar parmi 8 animaux.
- Accueil : joueur actif toujours visible, changement de joueur, et étoiles gagnées sur chaque tuile.
- Écrans de choix du mode, puis du niveau, avec les étoiles déjà obtenues. Le choix du mode est sauté si le jeu n'en a qu'un.
- Sauvegarde sur l'appareil des profils, des meilleurs résultats et de la coupure du son. Des données absentes ou abîmées ne bloquent jamais l'app.
- Une tuile de l'accueil ouvre désormais le choix du niveau au lieu de lancer le jeu directement.

Hors de ce change : modification et suppression d'un profil, remise à zéro des scores, volume et réglages parents (étape 5), vrais jeux (étapes 3 et 4).

## Capabilities

### New Capabilities
- `player-profiles`: créer des joueurs, choisir le joueur actif et en changer.
- `game-progress`: conserver les meilleurs résultats de chaque joueur et résister aux données absentes ou abîmées.

### Modified Capabilities
- `game-hosting`: l'accueil affiche les étoiles et mène au choix du mode et du niveau avant le lancement.
- `game-audio`: la coupure du son est conservée après la fermeture de l'app.

## Impact

- **Nouveau code :** services de stockage et de profils dans `angular/src/app/core/`, écrans `profiles/` et `game-menu/` dans `angular/src/app/shell/`.
- **Modifié :** accueil, routes, garde, écran de jeu, service audio, navigation aux flèches, textes, tests de bout en bout et README.
- **Contrat des jeux :** inchangé. Le jeu factice n'est pas modifié.
- **Dépendances :** aucune.
- **Données :** première écriture dans `localStorage`. Rien ne quitte l'appareil.
