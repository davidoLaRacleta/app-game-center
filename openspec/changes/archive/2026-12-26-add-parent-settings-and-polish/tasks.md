# Tasks

## 1. Données et services

- [x] 1.1 Ajouter `volume` à la sauvegarde ; vérifier par des tests qu'une sauvegarde actuelle est lue sans perte, avec le volume maximal, et qu'une valeur absente, invalide ou hors limites ne fait rien perdre
- [x] 1.2 Appliquer le volume dans `AudioService` ; vérifier par des tests le gain avec le son actif et coupé, au démarrage et pendant une note
- [x] 1.3 Ajouter `remove` et `resetStars` à `ProfileService` ; vérifier par des tests que les autres joueurs ne changent pas et que supprimer le joueur actif le désélectionne

## 2. Réglages parents

- [x] 2.1 Écrire `HoldButton` ; vérifier par des tests l'ouverture à 3 secondes, au doigt et au clavier, et chaque cas d'annulation
- [x] 2.2 Ajouter la route protégée et le bouton au choix du joueur ; vérifier par des tests l'accès par appui maintenu et le retour au choix du joueur en cas d'adresse directe
- [x] 2.3 Écrire l'écran des réglages : volume, bouton son, joueurs et confirmation ; vérifier par des tests la confirmation, l'annulation, Échap et l'absence de remise à zéro pour un joueur sans étoile, puis par des captures en paysage et en portrait

## 3. Finitions visuelles

- [x] 3.1 Ajouter les confettis à l'écran de fin ; vérifier par des tests qu'ils ne gênent pas les boutons et sont absents avec `prefers-reduced-motion`, puis par une capture
- [x] 3.2 Ajouter le retour à l'appui sur les tuiles, cartes et boutons ; vérifier dans le navigateur l'aspect appuyé, avec et sans mouvements réduits

## 4. Vérification d'ensemble

- [x] 4.1 Ajouter les tests de bout en bout : réglages à la souris, au toucher et au clavier, volume et suppression conservés après rechargement, étoiles remises à zéro pour un seul joueur, cibles d'au moins 64 px ; vérifier qu'ils passent sur Chromium et WebKit
- [x] 4.2 Vérifier un parcours complet au clavier, de la création du joueur aux deux modes puis aux réglages, et associer chaque critère de la section 10 de `docs/SPEC.md` à un test ou à un point de la liste iPad
- [x] 4.3 Mentionner l'accès aux réglages dans le README, puis lancer le build de production et tous les tests ; vérifier que tout est au vert et que Phaser reste absent du chargement initial
- [x] 4.4 Fournir à l'utilisateur la liste de contrôle complète de la v1, puis obtenir sa confirmation sur le véritable iPad : appui maintenu, volume, suppression, confettis fluides, retour à l'appui, son après une mise en veille, absence de zoom et de défilement, parcours seul d'un enfant qui ne lit pas

## Workflow follow-up

- Après validation de l'utilisateur, archiver le change et faire le commit de l'étape 5.
- Proposer ensuite le change de l'étape 6 (mise en ligne), avec deux ou trois hébergeurs gratuits au choix.
