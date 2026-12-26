# game-hosting Specification

## Purpose

Permet à un enfant de choisir un jeu, d'y jouer et d'en sortir de façon fiable, avec les mêmes commandes dans tous les jeux et sans rien laisser actif après la sortie.

## Requirements

### Requirement: Liste des jeux sur l'accueil
L'accueil MUST afficher une grande tuile par jeu disponible, reconnaissable à son icône et à sa couleur sans avoir à lire.

#### Scenario: Affichage des jeux
- **WHEN** le joueur ouvre l'accueil
- **THEN** chaque jeu disponible a une tuile avec son icône, sa couleur et son titre en français

#### Scenario: Lancement depuis une tuile
- **WHEN** le joueur active une tuile à la souris, au toucher ou au clavier
- **THEN** le choix du mode ou du niveau de ce jeu s'affiche

### Requirement: Accueil léger
L'app MUST charger le moteur et le code d'un jeu uniquement quand ce jeu est lancé.

#### Scenario: Ouverture de l'accueil
- **WHEN** le joueur ouvre l'accueil sans lancer de jeu
- **THEN** ni le moteur de jeu ni le code d'un jeu n'est téléchargé

### Requirement: Mode et niveau transmis au jeu
L'app MUST lancer chaque jeu avec un mode que ce jeu déclare et un niveau parmi facile, moyen et difficile.

#### Scenario: Lancement valide
- **WHEN** un jeu est lancé avec un de ses modes et un niveau
- **THEN** le jeu démarre dans ce mode et à ce niveau

#### Scenario: Adresse inconnue
- **WHEN** un joueur est actif et que l'adresse désigne un jeu, un mode ou un niveau qui n'existe pas
- **THEN** l'app revient à l'accueil sans message d'erreur

### Requirement: Commandes communes pendant le jeu
L'écran de jeu MUST garder visibles un bouton maison et un bouton son, d'au moins 64 px de côté et hors des zones masquées de l'écran.

#### Scenario: Retour à l'accueil
- **WHEN** le joueur active le bouton maison ou appuie sur Échap
- **THEN** le jeu s'arrête et l'accueil s'affiche

### Requirement: Fin de partie commune
À la fin d'une partie, l'app MUST afficher entre 1 et 3 étoiles et deux grands boutons, rejouer et accueil.

#### Scenario: Rejouer
- **WHEN** le joueur active le bouton rejouer
- **THEN** une nouvelle partie démarre avec le même jeu, le même mode et le même niveau

#### Scenario: Quitter après la partie
- **WHEN** le joueur active le bouton accueil de l'écran de fin
- **THEN** l'accueil s'affiche

#### Scenario: Fin signalée plusieurs fois
- **WHEN** le jeu signale plusieurs fois la fin d'une même partie
- **THEN** un seul écran de fin s'affiche, avec le premier résultat

### Requirement: Sortie sans résidu
Quitter un jeu MUST libérer tout ce qu'il utilisait : affichage, sons, minuteries et écouteurs.

#### Scenario: Entrées et sorties répétées
- **WHEN** le joueur entre dans un jeu et en sort 10 fois de suite
- **THEN** il ne reste sur l'accueil aucune zone de jeu ni aucun son actif

#### Scenario: Sortie pendant le chargement
- **WHEN** le joueur quitte l'écran avant la fin du chargement du jeu
- **THEN** le jeu ne démarre pas

### Requirement: Échec de chargement sans blocage
Si un jeu ne peut pas être chargé, l'app MUST proposer de réessayer ou de revenir à l'accueil avec des icônes compréhensibles sans lire.

#### Scenario: Réseau coupé au lancement
- **WHEN** le chargement d'un jeu échoue
- **THEN** l'écran affiche un bouton réessayer et le bouton maison reste actif

### Requirement: Pause automatique
Le jeu MUST se mettre en pause quand la page est masquée et reprendre quand elle redevient visible.

#### Scenario: Changement d'app
- **WHEN** le joueur passe à une autre app puis revient
- **THEN** la partie reprend dans l'état où elle était

### Requirement: Gestes involontaires neutralisés
Pendant un jeu, les gestes tactiles MUST NOT zoomer, faire défiler la page ni sélectionner du texte.

#### Scenario: Toucher à plusieurs doigts
- **WHEN** le joueur pince, glisse ou tape deux fois rapidement dans la zone de jeu
- **THEN** la page ne zoome pas, ne défile pas et ne sélectionne rien, et le jeu continue de réagir

### Requirement: Adaptation à l'écran
La zone de jeu MUST occuper l'espace disponible et s'adapter à la rotation sans interrompre la partie.

#### Scenario: Rotation en cours de partie
- **WHEN** l'iPad passe du paysage au portrait pendant une partie
- **THEN** le jeu reste entièrement visible et la partie continue

### Requirement: Étoiles sur les tuiles
Chaque tuile de l'accueil MUST afficher le total des meilleurs résultats du joueur actif dans ce jeu, tous modes et niveaux confondus.

#### Scenario: Plusieurs niveaux réussis
- **WHEN** le joueur a obtenu 3 étoiles en facile et 2 en moyen
- **THEN** la tuile affiche une étoile et le nombre 5

#### Scenario: Jeu jamais terminé
- **WHEN** le joueur n'a terminé aucune partie de ce jeu
- **THEN** la tuile affiche une étoile vide, sans nombre

### Requirement: Choix du mode
Si un jeu déclare plusieurs modes, l'app MUST les proposer avec de grandes icônes avant le choix du niveau.

#### Scenario: Plusieurs modes
- **WHEN** le joueur ouvre un jeu à plusieurs modes et en choisit un
- **THEN** le choix du niveau s'affiche pour ce mode

#### Scenario: Un seul mode
- **WHEN** le joueur ouvre un jeu à un seul mode
- **THEN** le choix du niveau s'affiche directement

### Requirement: Choix du niveau
Avant chaque lancement depuis l'accueil, l'app MUST proposer les trois niveaux, compréhensibles sans lire et tous accessibles, avec les étoiles déjà obtenues par le joueur actif.

#### Scenario: Lancement
- **WHEN** le joueur choisit un niveau
- **THEN** le jeu démarre dans le mode et au niveau choisis

#### Scenario: Meilleur résultat affiché
- **WHEN** le joueur a déjà obtenu 2 étoiles à un niveau
- **THEN** ce niveau montre 2 étoiles pleines sur 3

### Requirement: Retour depuis les choix
Les écrans de choix du mode et du niveau MUST garder visible un bouton maison d'au moins 64 px, équivalent à la touche Échap.

#### Scenario: Renoncer à jouer
- **WHEN** le joueur active le bouton maison ou appuie sur Échap
- **THEN** l'accueil s'affiche avec le même joueur

### Requirement: Célébration de fin de partie
L'écran de fin MUST fêter chaque partie terminée avec une animation de confettis, identique quel que soit le nombre d'étoiles.

#### Scenario: Partie terminée
- **WHEN** l'écran de fin s'affiche
- **THEN** des confettis tombent quelques secondes, et les boutons rejouer et accueil restent visibles et utilisables

#### Scenario: Mouvements réduits
- **WHEN** l'appareil demande de réduire les animations
- **THEN** l'écran de fin s'affiche sans confettis

### Requirement: Retour visuel à l'appui
Les tuiles, cartes et boutons de l'interface MUST montrer aussitôt qu'ils sont appuyés, y compris au toucher.

#### Scenario: Appui sur une tuile
- **WHEN** le joueur pose le doigt sur une tuile
- **THEN** elle s'enfonce légèrement tant que le doigt reste posé, ou change d'aspect sans mouvement si les animations sont réduites
