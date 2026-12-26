# Proposal

## Why

L'app n'a qu'un jeu. Les enfants de 5 et 7 ans ont envie d'un jeu d'action drôle, et `docs/SPEC.md` prévoit un jeu de rugby après le memory. Des aliments qui jouent au rugby rendent les plaquages comiques plutôt que punitifs.

## What Changes

- Nouveau jeu « Rugby rigolo » : un aliment court vers l'en-but, évite les défenseurs et marque 5 essais.
- Deux modes, qui ne diffèrent que par la façon de diriger : « Les couloirs » (toucher un des trois couloirs) et « Course libre » (glisser le doigt).
- Trois personnages au choix avant la partie : saucisse, brocoli et œuf. Ils courent à la même vitesse et ont chacun leur gag quand ils sont plaqués.
- Passes à un copain à partir du niveau moyen, pour échapper à un gros défenseur qui poursuit le porteur du ballon.
- Un plaquage ne fait jamais perdre : la course reprend un peu plus loin. Les étoiles dépendent du nombre de plaquages.
- Nouveaux sons glissés pour les effets comiques, disponibles pour tous les jeux.
- Code commun aux deux jeux sorti du memory, sans en changer le comportement.

Hors de ce change : la défense (plaquer les attaquants), prévue comme troisième mode après essai avec les enfants, le jeu à deux et d'autres personnages jouables.

## Capabilities

### New Capabilities
- `food-rugby`: règles et présentation du jeu de rugby des aliments. Ce change couvre l'attaque.

### Modified Capabilities
- `game-audio`: ajout de sons dont la hauteur glisse.

## Impact

- **Nouveau code :** `angular/src/app/games/food-rugby/` et `angular/src/app/games/shared/`.
- **Modifié :** registre des jeux, service audio, accès de test, imports du memory, tests de bout en bout, README.
- **Interface commune et contrat des jeux :** inchangés, sauf un son de plus dans `GameAudio`.
- **Données et dépendances :** inchangées.
