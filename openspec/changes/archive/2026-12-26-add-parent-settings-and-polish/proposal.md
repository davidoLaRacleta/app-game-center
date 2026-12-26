# Proposal

## Why

Les deux modes du memory sont jouables, mais les parents ne peuvent ni régler le volume, ni supprimer un joueur créé par erreur, ni remettre des étoiles à zéro. Cette étape ajoute ces réglages, soigne les retours visuels et vérifie l'app entière avant sa mise en ligne. Référence : `docs/SPEC.md`, étape 5 et section 5.

## What Changes

- Nouvel écran de réglages, ouvert par un appui maintenu de 3 secondes sur un bouton du choix du joueur.
- Réglage du volume, conservé sur l'appareil et commun à tous les joueurs.
- Suppression d'un joueur et remise à zéro de ses étoiles, avec confirmation.
- Écran de fin plus joyeux, avec une pluie de confettis.
- Petit retour visuel à l'appui sur les tuiles, cartes et boutons.
- Vérification de tout le parcours au clavier et des critères d'acceptation de la v1.

Hors de ce change : installation sur l'écran d'accueil, jeu hors connexion et hébergement (étape 6), modification du nom ou de l'avatar d'un joueur.

## Capabilities

### New Capabilities
- `parent-settings`: accès réservé aux parents, suppression d'un joueur et remise à zéro de ses étoiles.

### Modified Capabilities
- `game-audio`: ajout d'un volume réglable et conservé.
- `game-hosting`: ajout de la célébration de fin de partie et du retour visuel à l'appui.

## Impact

- **Nouveau code :** `angular/src/app/shell/settings/`.
- **Modifié :** choix du joueur (bouton d'accès), routes, services audio et profils, données sauvegardées, écran de fin, styles communs, textes.
- **Données :** un champ de volume s'ajoute à la sauvegarde. Les données existantes restent valides, avec le volume maximal, qui est celui d'aujourd'hui.
- **Contrat des jeux et jeux :** inchangés.
- **Dépendances :** aucune.
