# Tasks

## 1. Données et services

- [x] 1.1 Écrire `core/save-data.ts` (format version 1, validation élément par élément) ; vérifier par des tests les données absentes, illisibles, d'une version inconnue, en partie valides et avec un avatar inconnu
- [x] 1.2 Écrire `core/storage.service.ts`, seul accès à `localStorage` ; vérifier par des tests le rechargement, la copie de secours, et le fonctionnement en mémoire quand la lecture ou l'écriture échoue
- [x] 1.3 Écrire `core/profile.service.ts` (création, joueur actif, meilleur résultat, total par jeu) ; vérifier par des tests le nom nettoyé et limité à 12 caractères, les identifiants uniques, le résultat moins bon ignoré et la séparation entre joueurs
- [x] 1.4 Conserver la coupure du son dans `AudioService` ; vérifier par un test qu'un service recréé démarre avec le son coupé

## 2. Joueurs

- [x] 2.1 Dessiner les 8 avatars et le composant `app-avatar` ; vérifier par un test que chaque identifiant a un dessin et un nom français, et contrôler le rendu sur une capture d'écran
- [x] 2.2 Faire ignorer les champs de saisie par `ArrowNavigation` ; vérifier par un test que les flèches et Espace gardent leur effet normal dans un champ
- [x] 2.3 Créer l'écran `/profiles` ; vérifier par des tests une carte par profil, le choix d'un joueur et la première ouverture sans profil
- [x] 2.4 Créer l'écran `/profiles/new` ; vérifier par des tests la création, le nom vide, l'abandon avec le bouton et avec Échap, et l'avatar présélectionné
- [x] 2.5 Ajouter `playerGuard` aux routes de l'accueil et du jeu ; vérifier par des tests la redirection sans joueur actif et l'accès avec un joueur

## 3. Accueil et choix

- [x] 3.1 Extraire le rang de trois étoiles dans `shell/stars/` et l'utiliser dans l'écran de fin ; vérifier que les tests existants de l'écran de jeu passent toujours
- [x] 3.2 Ajouter les routes `/games/:gameId` et `/games/:gameId/:modeId`, et étendre le garde existant ; vérifier par des tests les valeurs inconnues et la redirection d'un jeu à un seul mode
- [x] 3.3 Créer les écrans de choix du mode et du niveau ; vérifier par des tests avec un jeu à deux modes les liens, les étoiles par niveau, le bouton maison et Échap
- [x] 3.4 Ajouter à l'accueil le bouton du joueur actif et le total d'étoiles, et diriger les tuiles vers `/games/:gameId` ; vérifier par des tests le total, l'étoile vide et le changement de joueur
- [x] 3.5 Enregistrer les étoiles au premier `onFinish` dans `GameHost` ; vérifier par des tests l'enregistrement unique et l'absence d'enregistrement en quittant avant la fin

## 4. Vérification d'ensemble

- [x] 4.1 Adapter les tests de bout en bout existants au choix du joueur ; vérifier qu'ils passent sur Chromium et WebKit
- [x] 4.2 Ajouter les parcours de bout en bout : profil créé puis étoiles retrouvées après rechargement, deux joueurs séparés, données abîmées, création au clavier, son coupé après rechargement, aucune donnée envoyée, taille minimale de 64 px sur les nouveaux écrans ; vérifier qu'ils passent sur Chromium et WebKit
- [x] 4.3 Ajouter au README où sont les données, leurs limites dans Safari et comment les effacer ; vérifier la marche à suivre dans un navigateur
- [x] 4.4 Lancer le build de production et tous les tests ; vérifier que tout est au vert et que Phaser reste absent du chargement initial
- [x] 4.5 Fournir à l'utilisateur une courte liste de contrôle, puis obtenir sa confirmation sur le véritable iPad : création d'un profil avec le clavier de l'écran sans zoom, bouton de validation accessible en paysage, choix du niveau compris par un enfant qui ne lit pas, étoiles retrouvées après fermeture de Safari, affichage en portrait

## Workflow follow-up

- Après validation de l'utilisateur, archiver le change et faire le commit de l'étape 2.
- Proposer ensuite le change de l'étape 3 (audio et mode A).
