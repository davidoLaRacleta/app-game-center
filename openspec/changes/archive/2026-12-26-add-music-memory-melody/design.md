# Design

## Context

Voir `proposal.md` pour la motivation. Points de l'existant qui orientent la conception :

- `ModeMenu` et `singleModeGuard` existent et sont testés. Déclarer un second mode suffit à afficher le choix.
- `createMusicMemoryGame` crée toujours `PairsScene`, sans lire `context.modeId`.
- `PairsScene` contient du code utile aux deux modes : face d'une note (dans `CardView`), cadre du clavier, suite finale.
- `layOutCards` place n'importe quel nombre de tuiles carrées et réserve 112 px en haut pour les boutons communs, placés dans les coins.
- `helpers.ts` passe directement de la tuile au niveau : tous les tests de bout en bout sont touchés par le nouveau choix.

## Goals / Non-Goals

**Goals:**
- Des règles testables sans Phaser ni minuterie, comme pour les paires.
- Partager l'affichage commun sans changer le mode des paires.

**Non-Goals:**
- Une classe de scène commune ou un moteur générique de mini-jeux.
- Un indicateur d'avancement (nombre de notes restantes) : non demandé par la spec, à ajouter si les enfants le réclament.
- De vraies mélodies connues : la séquence est aléatoire.

## Decisions

### 1. Organisation

```
games/music-memory/
  logic/melody-game.ts      règles de la mélodie (nouveau)
  logic/random.ts           type Random et shuffle, sortis de pairs-game.ts
  logic/star-thresholds.ts  seuils des deux modes
  logic/card-grid.ts        reçoit aussi le déplacement au clavier, sorti de pairs.scene.ts
  scenes/melody.scene.ts    affichage et commandes (nouveau)
  scenes/key-view.ts        une touche (nouveau)
  scenes/ear-view.ts        le bouton oreille (nouveau)
  scenes/note-face.ts       couleur, symbole et nom, sortis de card-view.ts
  scenes/focus-frame.ts     cadre du clavier, sorti de pairs.scene.ts
  scenes/finale.ts          suite finale, sortie de pairs.scene.ts
```

`create-music-memory-game.ts` choisit la scène selon `context.modeId`. Le mode s'appelle `melody`, titre « La mélodie », icône de touches de piano.

**Alternative :** une scène de base dont héritent les deux modes. Rejetée : de petites fonctions suffisent et restent plus faciles à lire.

### 2. Notes par niveau

| Niveau | Touches | Longueur |
|---|---|---|
| Facile | do, mi, sol, do aigu | 2 à 5 |
| Moyen | do, ré, mi, sol, la, do aigu | 3 à 7 |
| Difficile | les 8 notes | 3 à 9 |

En facile, les notes forment un accord : elles sont éloignées et toute suite sonne juste. En moyen, ce sont les notes déjà choisies pour éviter les demi-tons.

La même note n'est jamais tirée deux fois de suite : un enfant confond facilement une répétition avec une seule note longue.

### 3. Règles pures
`MelodyGame` reçoit le niveau et une fonction aléatoire. Il expose les touches, la séquence, le nombre d'erreurs et la lenteur, et connaît deux phases :

- **écoute :** `press()` renvoie `ignored` ;
- **réponse :** ouverte par `startAnswer()`, appelé par la scène après la dernière note.

`press(index)` renvoie `ignored`, `correct`, `wrong`, `complete` ou `won`. `wrong`, `complete` et `listenAgain()` ramènent à l'écoute et effacent la réponse en cours. `complete` ajoute une note. La lenteur s'active sur `wrong` et s'arrête sur `complete` ; elle n'augmente pas à chaque erreur.

### 4. Rythme

| Moment | Durée |
|---|---|
| Entre deux notes | 600 ms |
| Entre deux notes, après une erreur | 900 ms |
| Avant une séquence | 1000 ms |

Ces durées sont des constantes en haut de la scène. Tout passe par l'horloge de la scène, qui s'arrête avec la pause et disparaît à la destruction. Une seule séquence programmée existe à la fois.

### 5. Écouter ou jouer
- **Écoute :** les touches sont estompées et l'oreille est mise en évidence. La touche jouée reprend sa pleine couleur, avec un cadre blanc épais et un léger agrandissement.
- **Réponse :** toutes les touches ont leur pleine couleur. Une touche activée s'éclaire de la même façon.

Le cadre blanc rend la touche visible sans dépendre de la couleur. Avec `prefers-reduced-motion`, l'agrandissement est supprimé.

### 6. Placement
Les touches utilisent `layOutCards` sans modification, dans l'ordre de la gamme. L'oreille occupe la bande du haut, au centre, entre les deux boutons communs : 80 px de côté, sans réduire les touches.

Au clavier, la flèche du haut depuis la première ligne va à l'oreille et celle du bas en revient.

**Alternative :** l'oreille au milieu des touches. Rejetée : la grille changerait selon le niveau et un enfant la toucherait par erreur.

### 7. Étoiles
Le nombre d'essais demandé par la spec se compte ici en erreurs : une partie parfaite en a zéro, quel que soit le niveau.

| Niveau | Séquences à réussir | 3 étoiles | 2 étoiles |
|---|---|---|---|
| Facile | 4 | 1 erreur ou moins | 3 ou moins |
| Moyen | 5 | 2 ou moins | 4 ou moins |
| Difficile | 7 | 3 ou moins | 6 ou moins |

Les réécoutes ne comptent pas. Les seuils des deux modes restent dans `star-thresholds.ts`, pour être ajustés après essai.

### 8. Tests
La scène publie avec `publishForTests` la phase, la séquence, le nombre d'erreurs, la touche éclairée et les positions. `helpers.ts` choisit le mode avant le niveau.

Une partie difficile parfaite dure environ une minute. La suite permanente joue une partie complète en facile ; en moyen et en difficile, elle vérifie les touches et les premières séquences. La montée jusqu'à la longueur finale est couverte par les tests des règles, et par une partie complète lancée une fois à chaque niveau pendant le développement.

## Risks / Trade-offs

- [L'extraction du code commun peut abîmer les paires] → Faite en premier et seule : les tests existants doivent passer avant d'écrire la mélodie.
- [Au retour de veille, l'iPad peut rester muet jusqu'au premier geste, et la fin d'une séquence passer sans son] → Les touches s'éclairent quand même, et l'oreille rejoue tout.
- [Le rythme et les seuils sont des estimations] → Constantes regroupées, à ajuster après essai avec les enfants.
- [Neuf notes peuvent être trop pour 7 ans] → C'est la valeur de la spec ; à observer sur l'iPad.

## Migration Plan

Aucune donnée à migrer : la sauvegarde range déjà les étoiles par mode. Retour arrière : annuler le commit.
