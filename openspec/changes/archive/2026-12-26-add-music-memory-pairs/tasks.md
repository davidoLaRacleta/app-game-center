# Tasks

## 1. Règles du jeu

- [x] 1.1 Écrire `logic/notes.ts` ; vérifier par des tests les 8 fréquences, les symboles et couleurs uniques, et les noms français
- [x] 1.2 Écrire `logic/pairs-game.ts` avec un générateur aléatoire injecté ; vérifier par des tests la distribution de chaque niveau, l'écart d'au moins un ton en facile et en difficile, le mélange reproductible, chaque résultat de `flip`, le blocage après une paire manquée et le compte des essais
- [x] 1.3 Écrire `logic/star-thresholds.ts` ; vérifier par des tests les valeurs limites de chaque niveau et le minimum d'une étoile
- [x] 1.4 Écrire `logic/card-grid.ts` ; vérifier par des tests, pour 6 et 12 cartes sur iPad en paysage et en portrait et sur MacBook, que les cartes font au moins 64 px, ne se chevauchent pas et évitent la bande des boutons

## 2. Son

- [x] 2.1 Donner à `playNote` le nouveau timbre et sa décroissance ; vérifier que les tests existants de l'enveloppe, du plafond et de la libération passent, et ajouter un test sur la décroissance

## 3. Affichage

- [x] 3.1 Créer `index.ts` et `create-music-memory-game.ts` avec le rendu haute densité, et inscrire le jeu au registre ; vérifier sur WebKit au format iPad que le canvas a deux fois la taille CSS et la suit après une rotation, et que le `ResizeObserver` est arrêté à la sortie
- [x] 3.2 Dessiner les 8 symboles et les cartes (dos, face, marque trouvée, image unique du niveau difficile) ; contrôler le rendu de chaque niveau sur des captures d'écran
- [x] 3.3 Écrire `scenes/pairs.scene.ts` : toucher, réécoute, paire trouvée, paire manquée, suite finale et envoi du résultat ; vérifier par une partie complète à chaque niveau
- [x] 3.4 Ajouter le clavier avec son cadre et le respect de `prefers-reduced-motion` ; vérifier par une partie complète au clavier et une partie avec la préférence active

## 4. Tests de bout en bout et retrait du jeu factice

- [x] 4.1 Créer `core/test-access.ts` et publier l'état des cartes ; vérifier par un test que rien n'est publié quand `window.gameCenterTest` n'existe pas
- [x] 4.2 Faire jouer les tests existants avec le memory, puis supprimer `games/demo/` ; vérifier qu'il ne reste aucune référence au jeu factice dans `angular/` et que tous les tests passent sur Chromium et WebKit
- [x] 4.3 Ajouter les tests propres au jeu : paire trouvée, paire manquée avec appuis pendant l'attente, réécoute sans essai compté, étoiles selon les essais, rotation qui garde l'état des cartes, pause pendant l'attente ; vérifier qu'ils passent sur Chromium et WebKit
- [x] 4.4 Mettre à jour la section « Ajouter un jeu » du README avec le memory comme exemple ; vérifier que chaque fichier et chaque réglage cité existe

## 5. Vérification d'ensemble

- [x] 5.1 Lancer le build de production et tous les tests ; vérifier que tout est au vert et que Phaser reste absent du chargement initial
- [x] 5.2 Fournir à l'utilisateur une courte liste de contrôle, puis obtenir sa confirmation sur le véritable iPad : cartes nettes, timbre agréable, notes du niveau difficile distinguables par les enfants, fluidité, rotation, difficulté des étoiles

## Workflow follow-up

- Après validation de l'utilisateur, archiver le change et faire le commit de l'étape 3.
- Proposer ensuite le change de l'étape 4 (mode B, répétition de mélodie).
