# Design

## Context

Voir `proposal.md` pour la motivation. Points de l'existant qui orientent la conception :

- Le contrat de jeu fournit les modes, les niveaux, la pause, l'écran de fin et les étoiles. Il ne connaît pas de choix de personnage.
- Un jeu n'importe jamais le code d'un autre jeu. Or la configuration de Phaser, le cadre du clavier et le générateur aléatoire sont dans le memory.
- `GameAudio` ne joue que des notes de hauteur fixe.
- Les règles du memory n'ont pas de minuterie. Ici, le temps est au cœur du jeu.
- Une partie dure environ 2 minutes : trop long pour la rejouer en temps réel dans chaque test.

## Goals / Non-Goals

**Goals:**
- Un seul moteur de règles pour les deux modes, testable sans Phaser.
- Prouver par des tests que chaque vague est évitable.

**Non-Goals:**
- Un moteur physique : une distance suffit pour détecter un plaquage.
- Des règles de rugby réalistes, comme la passe en arrière.
- Préparer le code de la défense avant d'avoir essayé l'attaque.

## Decisions

### 1. Organisation

```
games/shared/                 code commun, sorti du memory
  phaser-game.ts              création de Phaser et adaptation à l'écran
  focus-frame.ts, random.ts
games/food-rugby/
  index.ts                    id "food-rugby", modes "lanes" et "free"
  create-food-rugby-game.ts
  logic/levels.ts             réglages de chaque niveau
  logic/run-game.ts           règles
  logic/star-thresholds.ts
  scenes/choose.scene.ts      choix du personnage
  scenes/run.scene.ts         course
  scenes/food-view.ts         un personnage et ses gags
  scenes/food-drawings.ts     dessins
  scenes/field-view.ts        terrain, en-but et essais marqués
```

### 2. Règles
`RunGame` avance avec `update(ms)` et renvoie ce qui s'est passé : `tackled`, `try` ou `won`. Le temps est découpé en petits pas, pour que le résultat ne dépende pas de la fluidité.

- La position en largeur va de 0 à 1.
- L'éloignement d'un défenseur est le temps restant avant qu'il croise le porteur. Les réglages s'expriment ainsi en temps de réaction, ce qui est plus facile à ajuster.
- Les couloirs et la course libre ne diffèrent que par `steer(x)` et le placement des défenseurs.

### 3. Vagues de défenseurs

| Niveau | Visible pendant | Entre deux vagues | Couloirs | Course libre |
|---|---|---|---|---|
| Facile | 3 s | 2,5 s | 1 ou 2 bloqués | 2 défenseurs |
| Moyen | 2,6 s | 1,95 s | 2 bloqués | 3 défenseurs, un peu attirés |
| Difficile | 2,2 s | 1,5 s | 2 bloqués, dont certains changent | jusqu'à 4 défenseurs, plus attirés |

Ces valeurs ont été relevées après le premier essai, jugé trop facile. Une course compte 7, 10 ou 13 vagues.

Une vague est créée quand elle devient visible : elle vise souvent la position du joueur, pour que chaque vague compte. Le passage libre est choisi en premier, les défenseurs sont placés autour.

Un test fait jouer un robot qui réagit avec un quart de seconde de retard, sur de nombreuses parties, à chaque niveau et dans chaque mode. Il doit finir sans plaquage.

### 4. Gros défenseur et passe
Une aubergine revient régulièrement en moyen et en difficile. Elle suit le joueur qui portait le ballon quand elle est apparue, et ne peut plaquer que lui. La passe devient donc utile et sa réussite est nette. Le copain est alors entouré d'un anneau.

Le copain n'est jamais plaqué. Il occupe toujours un autre couloir, ou un côté libre.

### 5. Après un plaquage
Le terrain s'arrête 1,8 s pour le gag. Les défenseurs proches disparaissent, et le porteur ne peut pas être plaqué pendant 0,8 s.

### 6. Étoiles

| Niveau | 3 étoiles | 2 étoiles |
|---|---|---|
| Facile | 3 plaquages ou moins | 8 ou moins |
| Moyen | 4 ou moins | 10 ou moins |
| Difficile | 5 ou moins | 12 ou moins |

Les seuils sont les mêmes dans les deux modes, dans un seul fichier, à ajuster après essai.

### 7. Choix du personnage
Une première scène Phaser, propre au jeu.
**Alternative :** un écran Angular et un champ dans le contrat de jeu. Rejetée : un seul jeu en a besoin.

### 8. Commandes
- **Toucher et souris :** toucher le copain fait la passe ; toucher ailleurs dirige. Seule la position horizontale compte : le doigt peut rester sous le personnage sans le cacher.
- **Clavier :** les flèches dirigent, Entrée ou Espace fait la passe.
- Deux flèches de chaque côté du personnage montrent quoi faire, jusqu'au premier geste.

### 9. Dessins et gags
Les personnages sont dessinés dans le code, avec un visage et des jambes animées. Saucisse : ressort. Brocoli : ses fleurs s'envolent. Œuf : il se fissure et un poussin sort. Le ballon est un citron.

### 10. Sons
`GameAudio` reçoit `playSlide(de, vers, durée)`, qui réutilise l'enveloppe et le plafond des notes. Les effets comiques sont des suites de sons glissés.

### 11. Tests de bout en bout
`publishForTests` accepte une fonction `advance(ms)`, qui avance les règles sans attendre. Elle n'est publiée que si le test l'a demandé avant le chargement. Les commandes sont testées en temps réel, les parties complètes avec `advance`. Une partie entière en temps réel est jouée pendant le développement.

### 12. Équipe adverse
`logic/teams.ts` décrit les couleurs de neuf équipes. Une est tirée au sort par partie. Les écussons ne sont pas reproduits : ils appartiennent aux fédérations, et les couleurs suffisent.

## Risks / Trade-offs

- [Sortir le code commun peut abîmer le memory] → Fait en premier et seul, avec tous ses tests au vert.
- [La difficulté est une estimation] → Réglages regroupés dans `levels.ts`, à ajuster avec les enfants.
- [Le terrain qui défile peut saccader] → Peu d'objets, dessins préparés une fois ; à vérifier sur l'iPad.
- [Un enfant peut ne pas comprendre la passe] → Anneau autour du copain ; sans passe, le plaquage reste drôle.

## Migration Plan

Aucune donnée à migrer. Retour arrière : annuler le commit.
