# Tasks

## 1. Préparation du code commun

- [x] 1.1 Sortir `logic/random.ts`, `scenes/note-face.ts`, `scenes/focus-frame.ts` et `scenes/finale.ts` du code des paires, sans changer son comportement ; vérifier que les tests unitaires et de bout en bout existants passent sans être modifiés

## 2. Règles de la mélodie

- [x] 2.1 Écrire `logic/melody-game.ts` avec un générateur aléatoire injecté ; vérifier par des tests les touches et longueurs de chaque niveau, l'absence de note répétée de suite, chaque résultat de `press`, l'allongement qui garde le début, la réécoute, la lenteur, le compte des erreurs et une partie complète à chaque niveau
- [x] 2.2 Ajouter les seuils de la mélodie à `logic/star-thresholds.ts` ; vérifier par des tests les valeurs limites de chaque niveau et le minimum d'une étoile
- [x] 2.3 Vérifier par des tests de `card-grid`, pour 4 et 8 touches sur iPad en paysage et en portrait et sur MacBook, que les touches font au moins 64 px, ne se chevauchent pas et évitent la bande du haut

## 3. Affichage

- [x] 3.1 Écrire `scenes/key-view.ts` et `scenes/melody.scene.ts` : touches, écoute, réponse, erreur, oreille, suite finale et envoi du résultat ; vérifier par une partie complète à chaque niveau et par des captures en paysage et en portrait
- [x] 3.2 Ajouter le clavier, oreille comprise, et le respect de `prefers-reduced-motion` ; vérifier par une partie complète au clavier et par un contrôle de la taille des touches avec la préférence active
- [x] 3.3 Déclarer le mode `melody` et choisir la scène selon le mode ; vérifier que le choix du mode s'affiche avec deux icônes compréhensibles et que chacune lance le bon mode

## 4. Tests de bout en bout

- [x] 4.1 Adapter `e2e/helpers.ts` et les tests existants au choix du mode ; vérifier qu'ils passent sur Chromium et WebKit
- [x] 4.2 Ajouter les tests de la mélodie : partie facile complète, erreur puis séquence identique et plus lente, appuis ignorés pendant l'écoute, réécoute sans erreur comptée, rotation et pause pendant une séquence, sortie pendant une séquence, étoiles enregistrées pour ce mode seulement ; vérifier qu'ils passent sur Chromium et WebKit

## 5. Vérification d'ensemble

- [x] 5.1 Lancer le build de production et tous les tests ; vérifier que tout est au vert et que Phaser reste absent du chargement initial
- [x] 5.2 Fournir à l'utilisateur une courte liste de contrôle, puis obtenir sa confirmation sur le véritable iPad : choix du mode compris sans lire, différence entre écouter et jouer, rythme, bouton oreille, son après une mise en veille, difficulté et étoiles

## Workflow follow-up

- Après validation de l'utilisateur, archiver le change et faire le commit de l'étape 4.
- Proposer ensuite le change de l'étape 5 (finitions).
