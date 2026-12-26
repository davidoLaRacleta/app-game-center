# Proposal

## Why

Le socle, les joueurs et les étoiles sont prêts, mais il n'y a encore aucun vrai jeu. Ce change apporte le premier : le memory musical, avec son mode « paires de sons » sur trois niveaux. Référence : `docs/SPEC.md`, étape 3 et section 6.

## What Changes

- Nouveau jeu « Memory musical », avec un mode : retrouver les paires de cartes qui jouent la même note.
- Trois niveaux : 6 cartes, 12 cartes, puis 12 cartes identiques à reconnaître au son seul.
- Gamme de do majeur, avec une couleur, un symbole et un nom français fixes par note. Le mode B les réutilisera.
- Étoiles selon le nombre d'essais, toujours au moins une.
- Timbre plus musical pour toutes les notes : une attaque douce, puis un son qui décroît comme une lame de xylophone.
- Affichage net sur l'écran haute densité de l'iPad.
- Retrait du jeu factice. Les tests et le README s'appuient désormais sur le memory musical.

Hors de ce change : mode B (étape 4), réglages parents et volume (étape 5), animations de finition (étape 5).

## Capabilities

### New Capabilities
- `music-memory`: règles et présentation du memory musical. Ce change couvre la gamme et le mode des paires ; l'étape 4 y ajoutera la mélodie.

### Modified Capabilities

Aucune. Le nouveau timbre respecte l'exigence « Notes douces » de `game-audio` telle qu'elle est écrite.

## Impact

- **Nouveau code :** `angular/src/app/games/music-memory/`.
- **Supprimé :** `angular/src/app/games/demo/`.
- **Modifié :** registre des jeux, service audio (timbre), tests de bout en bout et README.
- **Contrat des jeux :** inchangé.
- **Dépendances :** aucune.
- **Données :** les étoiles gagnées avec le jeu factice restent dans la sauvegarde, sans être affichées.
