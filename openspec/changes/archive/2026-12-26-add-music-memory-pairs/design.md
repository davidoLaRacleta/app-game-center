# Design

## Context

Voir `proposal.md` pour la motivation. Points de l'existant qui orientent la conception :

- Le contrat de jeu, l'écran de jeu, l'enregistrement des étoiles et `playNote` existent. L'écran de jeu fournit déjà les boutons, la pause et l'écran de fin.
- Le jeu factice utilise `Scale.RESIZE`. D'après la documentation de Phaser 4.3, ce mode dessine à la taille CSS : l'image est floue sur un écran 2x. C'était sans importance pour un rond.
- `playNote` produit une sinusoïde à volume constant, proche d'un bip.
- Tous les tests de bout en bout jouent avec le jeu factice, dont la cible est au centre de l'écran. Playwright ne voit pas le contenu d'un canvas.
- Les boutons communs occupent les deux coins du haut, jusqu'à 88 px, plus si la marge de sécurité est grande.

## Goals / Non-Goals

**Goals:**
- Des règles testables sans Phaser ni navigateur.
- Des notes réutilisables telles quelles par le mode B.

**Non-Goals:**
- Déclarer le mode B avant qu'il soit jouable. L'écran de choix du mode reste donc invisible jusqu'à l'étape 4.
- Extraire une configuration Phaser commune à plusieurs jeux : il n'y a qu'un jeu.

## Decisions

### 1. Organisation

```
games/music-memory/
  index.ts                      définition du jeu, id "music-memory", mode "pairs"
  create-music-memory-game.ts   configuration de Phaser
  logic/notes.ts                les 8 notes
  logic/pairs-game.ts           règles
  logic/star-thresholds.ts      seuils des étoiles
  logic/card-grid.ts            placement des cartes
  scenes/pairs.scene.ts         affichage et commandes
  scenes/note-symbols.ts        dessin des symboles
```

### 2. Notes
Un tableau de 8 notes : identifiant, fréquence, nom, couleur, symbole.

| Note | Couleur | Symbole |
|---|---|---|
| do | rouge | rond |
| ré | orange | carré |
| mi | jaune foncé | triangle |
| fa | vert | étoile |
| sol | turquoise | cœur |
| la | bleu | losange |
| si | violet | croix |
| do aigu | rose framboise | lune |

Le symbole est blanc sur une carte de la couleur de la note.

### 3. Choix des notes par niveau
- **Facile :** 3 notes au hasard parmi do, ré, mi, sol, la, do aigu.
- **Moyen :** 6 notes au hasard parmi les 8. L'image aide, les demi-tons ne gênent pas.
- **Difficile :** les 6 notes de la liste du niveau facile. Elles sont séparées d'au moins un ton, ce qui exclut les paires mi-fa et si-do, trop proches pour de jeunes oreilles.

### 4. Règles pures
`PairsGame` reçoit le niveau et une fonction aléatoire. `flip(index)` renvoie ce qui s'est passé : `ignored`, `replayed`, `first`, `match`, `miss` ou `won`. Après un `miss`, les cartes restent bloquées jusqu'à `hideMissed()`, appelé par la scène au bout d'une seconde. La logique ne contient donc aucune minuterie.

Un essai correspond à une seconde carte retournée. Le mélange est un Fisher-Yates.

### 5. Seuils des étoiles

| Niveau | Paires | 3 étoiles | 2 étoiles |
|---|---|---|---|
| Facile | 3 | 6 essais ou moins | 9 ou moins |
| Moyen | 6 | 12 ou moins | 18 ou moins |
| Difficile | 6 | 16 ou moins | 24 ou moins |

Un joueur à la mémoire parfaite a besoin d'environ 5 essais en facile et 10 en moyen. Les seuils laissent donc une marge à un enfant. Ils sont regroupés dans un seul fichier, pour être ajustés après essai avec les enfants.

### 6. Netteté
Phaser n'a pas de réglage de résolution. Le jeu utilise le mode `Scale.NONE` : canvas à la taille du conteneur multipliée par la densité de l'écran, limitée à 2, et `zoom` égal à l'inverse. Un `ResizeObserver` sur le conteneur appelle `scale.resize()` et il est arrêté dans `destroy()`. La scène reçoit la densité pour convertir ses tailles en pixels CSS.
Le lissage du temps de Phaser est désactivé (`fps.smoothStep: false`). Mesuré à 30 images par seconde, il faisait durer une seconde de jeu entre 1,4 et 2,1 s.

**Alternative :** garder `RESIZE`. Rejetée : symboles et textes flous sur l'iPad.

### 7. Placement des cartes
Une fonction pure reçoit la taille de l'écran et le nombre de cartes, essaie chaque nombre de colonnes qui remplit toutes les lignes, et garde celui qui donne les plus grandes cartes. Une bande est réservée en haut pour les boutons. L'ordre des cartes ne change jamais, seul leur emplacement change.

Le jeu ne connaît pas les marges de sécurité de l'écran. La bande du haut (112 px) et les bords (24 px) les couvrent sur l'iPad.

### 8. Scène
- Chaque carte est un conteneur Phaser avec un dos, une face et une marque « trouvée » (cadre épais et coche). Se retourner est un tween de largeur ; sans animation, la face change directement.
- L'état affiché suit toujours la logique : la règle s'applique au toucher, l'animation ne bloque rien.
- L'attente d'une seconde et la suite finale utilisent l'horloge de la scène. Elles s'arrêtent avec la pause et disparaissent à la destruction.
- Le cadre du clavier n'apparaît qu'à la première flèche et disparaît au toucher suivant. Les flèches se déplacent dans la grille affichée.

### 9. Timbre
`AudioService` remplace la sinusoïde par une `PeriodicWave` avec deux harmoniques faibles, et le palier de l'enveloppe par une décroissance progressive. L'onde est normalisée : le plafond de volume actuel reste valable. Le contrat `playNote(frequency, durationMs?)` ne change pas.

### 10. Accès de test
Le jeu publie, pour chaque carte, sa position à l'écran, sa note et son état dans `window.gameCenterTest`, **seulement si** cet objet existe déjà. Playwright le crée avant le chargement de l'app ; pour un joueur, il n'existe pas et rien n'est publié. Le code tient dans `core/test-access.ts`.
**Alternative :** un build de test séparé. Rejetée : les tests ne porteraient plus sur le build de production.

### 11. Retrait du jeu factice
Le dossier `games/demo/` disparaît en même temps que ses références. Les tests de bout en bout du socle (10 entrées et sorties, appuis rapides, rotation, son coupé, réessai) sont conservés et jouent avec le memory. Le README prend le memory comme exemple pour ajouter un jeu.

## Risks / Trade-offs

- [Le mode `NONE` avec un zoom inverse peut décaler les touchers ou l'image après une rotation] → Première tâche du groupe affichage, avec un test de position avant et après rotation, puis essai sur le véritable iPad.
- [Canvas quatre fois plus grand en densité 2] → Peu d'objets à l'écran ; fluidité à vérifier sur l'iPad.
- [Son coupé en difficile : les cartes sont indiscernables] → La partie reste terminable au hasard et l'icône du son coupé est visible. Pas de blocage ajouté.
- [Les seuils d'étoiles sont des estimations] → À ajuster après essai avec les enfants.
- [Le nouveau timbre change le son de toute l'app] → Aucun autre jeu n'existe ; à écouter sur l'iPad.

## Migration Plan

Aucune donnée à migrer. Les résultats du jeu factice restent valides dans la sauvegarde et sont ignorés, comme prévu à l'étape 2. Retour arrière : annuler le commit.
