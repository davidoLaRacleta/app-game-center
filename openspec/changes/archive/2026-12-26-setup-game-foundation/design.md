# Design

## Context

Voir `proposal.md` pour la motivation et `docs/SPEC.md` pour la vision complète. Contraintes qui orientent la conception :

- Le dépôt ne contient que la configuration : aucun code existant à respecter.
- L'app est servie depuis un conteneur Debian 13 arm64 sur un Mac. L'iPad doit y accéder par le Wi-Fi, en HTTP simple.
- Phaser 4.3, vérifié dans ses sources : `Game.destroy()` est asynchrone. La destruction a lieu à l'image suivante, avant le contrôle de pause ; un jeu en pause est donc bien détruit.
- Phaser suspend déjà sa boucle quand la page est masquée.
- Phaser pèse environ 410 Ko compressé : il doit rester hors du chargement initial.

## Goals / Non-Goals

**Goals:**
- Un contrat de jeu assez stable pour que les étapes 2 à 4 ne le modifient pas.
- Un nettoyage garanti par l'écran de jeu, même si un jeu oublie une partie du sien.

**Non-Goals:**
- Construire les briques des étapes suivantes (profils, sauvegarde, gamme, réglages).
- Créer un cadre générique au-dessus de Phaser.

## Decisions

### 1. Les modes sont déclarés par le jeu et choisis dans Angular
`GameDefinition` contient `modes`, et `modeId` figure dans `GameContext` et `GameResult`. Le code exact est dans `docs/SPEC.md`, section 4.
**Alternative :** des menus dans chaque jeu Phaser. Rejetée : chaque jeu referait ses menus, son clavier et ses tests.

### 2. L'adresse contient toute la configuration de la partie
Route : `/play/:gameId/:modeId/:difficulty`. Un garde vérifie les trois valeurs dans le registre et redirige vers l'accueil si l'une est inconnue. L'étape 2 insérera l'écran de choix sans changer cette route. D'ici là, les tuiles mènent au premier mode en `easy`.

### 3. `game-host` est seul responsable du cycle de vie
États : `loading`, `playing`, `finished`, `error`, portés par un signal.

- **Chargement :** chaque lancement a un numéro. Si le composant est détruit ou relancé avant la fin de `load()`, le résultat est ignoré.
- **Rejouer :** détruire l'instance, puis en créer une neuve. Pas de méthode `restart` dans le contrat : un seul chemin à tester.
- **Fin :** seul le premier `onFinish` d'une partie compte.
- **Conteneur :** chaque partie reçoit son propre élément `div`, retiré du DOM à la sortie. Aucun canvas ne reste visible pendant la destruction asynchrone de Phaser.
- **Sortie :** `destroy()` du jeu, puis libération de son audio.

**Alternative :** laisser chaque jeu gérer sa sortie. Rejetée : un oubli laisserait un son ou un canvas.

### 4. Angular sans zone.js
Phaser appelle `requestAnimationFrame` en continu. Sans zone.js, ces appels ne déclenchent pas la détection de changements, et `runOutsideAngular` devient inutile. Les retours du jeu mettent à jour des signals.

### 5. Un seul `AudioContext`, une session par partie
`AudioService` possède le contexte et un gain principal, qui sert à couper le son. Chaque partie reçoit un objet `GameAudio` limité au besoin actuel : `playNote(frequency, durationMs?)`. L'écran de jeu garde la main sur la libération de cette session, qui arrête toutes ses notes.

- **Enveloppe :** montée et descente courtes du gain autour d'un oscillateur, pour éviter les clics.
- **Saturation :** nombre de notes simultanées plafonné ; la plus ancienne s'efface en premier.
- **Déblocage :** des écouteurs de geste sur le document appellent `resume()` dès que le contexte n'est pas `running`. Ils restent en place, car Safari peut passer à l'état `interrupted` après une veille.
- **Mode silencieux de l'iPad :** demander `navigator.audioSession.type = 'playback'` si l'API existe. À confirmer sur le véritable iPad.
- **Phaser :** configuré avec `audio.noAudio`, pour éviter un second contexte audio.

La coupure du son reste en mémoire. Sa sauvegarde relève de l'étape 2.

### 6. Taille et gestes
- Phaser utilise le mode `Scale.RESIZE` ; la scène replace ses éléments à chaque changement de taille.
- L'écran de jeu utilise `touch-action: none`, `user-select: none`, `overscroll-behavior: none`, les marges `env(safe-area-inset-*)` et la hauteur `100dvh`.
- Safari peut ignorer les restrictions de zoom de la balise viewport : l'écran de jeu bloque aussi `gesturestart` et le double appui, avec des écouteurs retirés à la sortie.

### 7. Jeu factice
Dossier `games/demo/`, un seul mode. Une grande forme centrale joue une note et s'anime à chaque appui, ou avec Entrée ou Espace ; après 5 appuis, elle appelle `onFinish`. Il exerce tout le contrat avec très peu de code. Les notions de scène, de boucle de jeu et de tween y sont expliquées en commentaires brefs.

### 8. Tests
- **Vitest** (par défaut avec Angular CLI) : registre, garde, cycle de vie avec un faux jeu, audio avec un faux `AudioContext`.
- **Playwright** : Chromium et WebKit au format iPad paysage. La forme factice étant au centre, un clic au centre du canvas suffit. Un script injecté compte les oscillateurs actifs pour vérifier le silence à la sortie.
- Les tests de bout en bout tournent sur le build de production, servi en local.

### 9. Devcontainer
- `appPort` publie le port 4200 sur le Mac, donc sur le réseau local. Le transfert de port de VS Code se limite par défaut au Mac lui-même.
- `npm start` lance `ng serve --host 0.0.0.0`.
- L'installation des navigateurs Playwright s'ajoute à l'étape conditionnelle du projet Angular. Le premier lancement se fait à la main, car le projet n'existe pas encore lors de la reconstruction.

### 10. Noms de fichiers
Style `2016` d'Angular CLI (`audio.service.ts`), conforme à l'arborescence de la spec.

## Risks / Trade-offs

- [Le son se comporte différemment sur le véritable iPad et dans WebKit sous Linux] → Essai obligatoire sur l'iPad avant de valider l'étape.
- [Le port 4200 est visible sur tout le réseau local] → Usage réservé au Wi-Fi de la maison ; l'app ne contient aucune donnée sensible.
- [Le pare-feu du Mac ou l'isolation des appareils par la box bloque l'iPad] → Points de dépannage dans le README.
- [Phaser 4 est récent et beaucoup d'exemples visent Phaser 3] → Vérifier l'API dans les types et les guides livrés avec le paquet (`node_modules/phaser/skills`).
- [Trop de contextes WebGL après des lancements répétés] → Le test des 10 entrées et sorties vérifie aussi que le jeu répond encore ensuite.

## Migration Plan

1. Modifier le devcontainer, puis le reconstruire avant de créer le projet Angular.
2. Retour arrière : restaurer `devcontainer.json` et supprimer `angular/`. Aucune donnée d'utilisateur n'est concernée.
