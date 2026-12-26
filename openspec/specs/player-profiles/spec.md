# player-profiles Specification

## Purpose

Permet à chaque enfant de se reconnaître et de choisir son profil seul, sans savoir lire, sur un appareil partagé.

## Requirements

### Requirement: Choix du joueur à l'ouverture
À chaque ouverture ou rechargement, l'app MUST demander qui joue avant d'afficher l'accueil ou un jeu.

#### Scenario: Choix d'un profil existant
- **WHEN** l'app s'ouvre alors que des profils existent, puis que le joueur active sa carte
- **THEN** l'accueil s'affiche avec ce joueur

#### Scenario: Première ouverture
- **WHEN** l'app s'ouvre alors qu'aucun profil n'existe
- **THEN** seul un grand bouton de création de profil est proposé

#### Scenario: Adresse ouverte sans joueur choisi
- **WHEN** l'adresse de l'accueil, d'un choix de niveau ou d'un jeu est ouverte sans joueur actif
- **THEN** le choix du joueur s'affiche

### Requirement: Cartes de joueur reconnaissables
Chaque profil MUST être présenté par une grande carte avec son avatar et son nom, d'au moins 64 px de côté.

#### Scenario: Plusieurs profils
- **WHEN** plusieurs profils existent
- **THEN** ils ont chacun leur carte et restent tous accessibles, même s'ils dépassent la hauteur de l'écran

### Requirement: Création d'un profil
L'app MUST permettre de créer un profil avec un avatar parmi au moins 8 animaux et un nom de 1 à 12 caractères, sans limiter le nombre de profils.

#### Scenario: Profil créé
- **WHEN** le joueur choisit un avatar, saisit un nom et valide
- **THEN** le profil est conservé, devient le joueur actif et l'accueil s'affiche

#### Scenario: Nom vide
- **WHEN** le nom est vide ou ne contient que des espaces
- **THEN** la validation est impossible, sans message de reproche

#### Scenario: Abandon
- **WHEN** le joueur revient en arrière ou appuie sur Échap pendant la création
- **THEN** aucun profil n'est créé et le choix du joueur s'affiche

### Requirement: Changement de joueur
L'accueil MUST toujours afficher l'avatar du joueur actif dans un bouton qui permet d'en changer.

#### Scenario: Changer de joueur
- **WHEN** le joueur active ce bouton puis choisit un autre profil
- **THEN** l'accueil affiche ce profil et ses propres étoiles

### Requirement: Profils utilisables avec chaque commande
Le choix et la création d'un profil MUST être entièrement utilisables à la souris, au toucher et au clavier.

#### Scenario: Création au clavier
- **WHEN** le joueur crée un profil uniquement au clavier
- **THEN** il peut choisir l'avatar avec les flèches, déplacer le curseur dans le nom et valider avec Entrée
