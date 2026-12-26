# Proposal

## Why

Le memory musical ne propose que le mode des paires. Ce change ajoute son second mode, « répète la mélodie », qui fait travailler l'écoute et la mémoire d'une suite de notes. Référence : `docs/SPEC.md`, étape 4 et section 6.

## What Changes

- Nouveau mode « La mélodie » : des touches colorées jouent une séquence, que l'enfant reproduit. Elle s'allonge d'une note à chaque réussite.
- Trois niveaux : 4 touches (de 2 à 5 notes), 6 touches (de 3 à 7 notes) et 8 touches (de 3 à 9 notes).
- En cas d'erreur, la même séquence est rejouée plus lentement, sans son ni message négatif.
- Un bouton oreille permet de réécouter la séquence à volonté.
- Étoiles selon le nombre d'erreurs, toujours au moins une.
- Le jeu a désormais deux modes : l'écran de choix du mode, déjà construit à l'étape 2, apparaît avant le choix du niveau.

Hors de ce change : réglages parents et volume, animations de finition (étape 5).

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities
- `music-memory`: ajout des exigences du mode mélodie. Celles des notes et du mode des paires ne changent pas.

## Impact

- **Nouveau code :** règles et scène de la mélodie dans `angular/src/app/games/music-memory/`.
- **Modifié :** définition et création du jeu, seuils des étoiles, extraction du code d'affichage commun aux deux modes, tests de bout en bout (un choix de plus avant le niveau).
- **Interface commune et contrat des jeux :** inchangés. `game-hosting` décrit déjà le choix entre plusieurs modes.
- **Données :** les étoiles déjà gagnées dans les paires sont conservées. Celles de la mélodie s'ajoutent au total de la tuile.
- **Dépendances :** aucune.
