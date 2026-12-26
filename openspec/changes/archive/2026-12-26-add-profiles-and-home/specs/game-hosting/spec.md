# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Liste des jeux sur l'accueil
L'accueil MUST afficher une grande tuile par jeu disponible, reconnaissable à son icône et à sa couleur sans avoir à lire.

#### Scenario: Affichage des jeux
- **WHEN** le joueur ouvre l'accueil
- **THEN** chaque jeu disponible a une tuile avec son icône, sa couleur et son titre en français

#### Scenario: Lancement depuis une tuile
- **WHEN** le joueur active une tuile à la souris, au toucher ou au clavier
- **THEN** le choix du mode ou du niveau de ce jeu s'affiche

### Requirement: Mode et niveau transmis au jeu
L'app MUST lancer chaque jeu avec un mode que ce jeu déclare et un niveau parmi facile, moyen et difficile.

#### Scenario: Lancement valide
- **WHEN** un jeu est lancé avec un de ses modes et un niveau
- **THEN** le jeu démarre dans ce mode et à ce niveau

#### Scenario: Adresse inconnue
- **WHEN** un joueur est actif et que l'adresse désigne un jeu, un mode ou un niveau qui n'existe pas
- **THEN** l'app revient à l'accueil sans message d'erreur
