# Tasks

## 1. Code commun

- [x] 1.1 Sortir la création de Phaser, l'adaptation à l'écran, le cadre du clavier et le générateur aléatoire du memory vers `games/shared/` ; vérifier que tous les tests existants passent, en ne changeant que leurs imports
- [x] 1.2 Ajouter `playSlide` à `AudioService` ; vérifier par des tests la hauteur, l'enveloppe, le plafond et l'arrêt à la sortie

## 2. Règles

- [x] 2.1 Écrire `logic/levels.ts` et `logic/run-game.ts` ; vérifier par des tests la direction dans chaque mode, le plaquage et la reprise, la passe et le gros défenseur, les 5 essais, l'indépendance envers la fluidité, et le robot qui finit sans plaquage à chaque niveau et dans chaque mode
- [x] 2.2 Écrire `logic/star-thresholds.ts` ; vérifier par des tests les valeurs limites et le minimum d'une étoile

## 3. Affichage

- [x] 3.1 Dessiner les personnages et leurs gags ; contrôler chacun sur des captures
- [x] 3.2 Écrire le choix du personnage et la course, avec les commandes et les sons ; vérifier par une partie complète en temps réel dans chaque mode, et par des captures en paysage et en portrait
- [x] 3.3 Respecter `prefers-reduced-motion` ; vérifier un plaquage avec la préférence active
- [x] 3.4 Déclarer le jeu et l'inscrire au registre ; vérifier que sa tuile, ses modes et ses niveaux s'affichent

## 4. Tests de bout en bout

- [x] 4.1 Ajouter `advance` à l'accès de test ; vérifier par un test qu'il n'est pas publié pour un joueur
- [x] 4.2 Ajouter les tests du jeu : choix, direction et passe à la souris, au toucher et au clavier dans les deux modes, plaquage et reprise, partie complète et étoiles, rotation, pause, sortie sans résidu ; vérifier qu'ils passent sur Chromium et WebKit

## 5. Vérification d'ensemble

- [x] 5.1 Mettre à jour le README, puis lancer le build et tous les tests ; vérifier que tout est au vert et que Phaser reste absent du chargement initial
- [ ] 5.2 Fournir à l'utilisateur une courte liste de contrôle, puis obtenir sa confirmation sur le véritable iPad : gags drôles, commandes des deux modes, passe comprise, fluidité, vitesse et étoiles pour chaque enfant

## 6. Retours du premier essai

- [x] 6.1 Ajouter des défenseurs à chaque niveau ; vérifier que le robot finit toujours sans plaquage
- [x] 6.2 Habiller les défenseurs d'un maillot et d'un bandeau aux couleurs d'une équipe tirée au sort ; vérifier le tirage par un test et les neuf équipes sur des captures

## Workflow follow-up

- Après validation de l'utilisateur, archiver le change et faire le commit.
- Proposer ensuite le mode défense, selon l'avis des enfants.
