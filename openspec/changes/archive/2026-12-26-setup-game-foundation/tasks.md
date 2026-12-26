# Tasks

## 1. Environnement

- [x] 1.1 Ajouter le port 4200 (`appPort`) et l'installation conditionnelle des navigateurs Playwright dans `.devcontainer/devcontainer.json` ; vérifier que le JSON est valide et que la commande passe `sh -n`
- [x] 1.2 Demander à l'utilisateur de reconstruire le conteneur, puis s'arrêter ; vérifier à la reprise que `node -v` affiche 24.15 ou plus récent et que `openspec --version` affiche 2.x

## 2. Projet Angular

- [x] 2.1 Créer le projet dans `angular/` (strict, sans zone.js, routes, sans SSR, Vitest, noms de fichiers `2016`, sans dépôt Git imbriqué) ; vérifier que `npm run build` et `npm test` réussissent
- [x] 2.2 Ajouter Phaser 4.3 et Playwright, installer Chromium et WebKit, configurer les deux navigateurs avec un format iPad paysage pour WebKit ; vérifier qu'un test ouvrant la page d'accueil passe sur les deux
- [x] 2.3 Configurer `npm start` pour écouter sur `0.0.0.0:4200` et écrire dans le README le lancement, les tests, l'accès depuis l'iPad et le dépannage réseau ; vérifier chaque commande npm citée

## 3. Contrat, registre et accueil

- [x] 3.1 Écrire `core/game.model.ts` selon `docs/SPEC.md` et `core/game-registry.ts` ; vérifier par un test que les identifiants sont uniques et que chaque jeu a au moins un mode
- [x] 3.2 Créer le fichier unique des textes français et l'accueil avec ses tuiles utilisables à la souris, au toucher et au clavier ; vérifier par un test l'affichage d'une tuile par jeu et son lien
- [x] 3.3 Ajouter la route `/play/:gameId/:modeId/:difficulty` et son garde ; vérifier par des tests le cas valide et le retour à l'accueil pour chaque valeur inconnue

## 4. Audio

- [x] 4.1 Créer `core/audio.service.ts` avec contexte unique, note à enveloppe douce, plafond de notes simultanées et sessions par partie ; vérifier avec un faux `AudioContext` l'enveloppe, le plafond et l'arrêt des notes à la libération
- [x] 4.2 Ajouter le déblocage au premier geste, la reprise après interruption, le type de session `playback` et la coupure du son ; vérifier par des tests les états `suspended` et `interrupted`, l'absence de l'API `audioSession` et le silence immédiat

## 5. Écran de jeu

- [x] 5.1 Créer `shell/game-host/` avec chargement à la demande, états, destruction, rejouer et erreur avec réessai ; vérifier avec un faux jeu la sortie pendant le chargement, le double `onFinish`, rejouer et l'échec de chargement
- [x] 5.2 Ajouter les boutons maison et son, la touche Échap et l'écran de fin avec étoiles, rejouer et accueil ; vérifier par des tests chaque commande et une taille minimale de 64 px
- [x] 5.3 Ajouter la pause automatique, les marges de sécurité et le blocage des gestes involontaires ; vérifier par des tests les appels à `pause` et `resume` et le retrait des écouteurs à la sortie

## 6. Jeu factice

- [x] 6.1 Créer `games/demo/` avec sa scène Phaser (forme centrale, note, animation, clavier, fin après 5 appuis, adaptation à la taille, `prefers-reduced-motion`) et l'inscrire au registre ; vérifier qu'une partie se joue à la souris, au toucher et au clavier
- [x] 6.2 Documenter dans le README comment ajouter un jeu ; vérifier que la marche à suivre correspond aux fichiers de `games/demo/` et ne modifie que `game-registry.ts`

## 7. Vérification d'ensemble

- [x] 7.1 Écrire les tests de bout en bout : partie complète puis rejouer, 10 entrées et sorties sans canvas ni oscillateur actif, appuis rapides, rotation, accueil sans téléchargement de Phaser ; vérifier qu'ils passent sur Chromium et WebKit
- [x] 7.2 Lancer le build de production et tous les tests ; vérifier que tout est au vert et que Phaser est absent du chargement initial
- [x] 7.3 Fournir à l'utilisateur l'adresse Wi-Fi et une courte liste de contrôle, puis obtenir sa confirmation sur le véritable iPad : son au premier toucher, son après une veille, mode silencieux, zoom et défilement bloqués, rotation, boutons bien placés, 10 entrées et sorties

## Workflow follow-up

- Après validation de l'utilisateur, faire le commit de l'étape 1.
- Archiver le change, puis proposer celui de l'étape 2 (profils et accueil).
- Retirer le jeu factice quand le mode A du memory musical sera jouable (étape 3).
