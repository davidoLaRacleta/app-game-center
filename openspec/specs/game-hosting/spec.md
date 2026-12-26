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
- **THEN** le jeu correspondant s'ouvre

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
- **WHEN** l'adresse désigne un jeu, un mode ou un niveau qui n'existe pas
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
