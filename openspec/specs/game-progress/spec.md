# game-progress Specification

## Purpose

Conserve sur l'appareil les étoiles de chaque joueur et garantit qu'un problème de sauvegarde n'empêche jamais de jouer.

## Requirements

### Requirement: Meilleur résultat conservé
L'app MUST conserver, pour chaque joueur, jeu, mode et niveau, le plus grand nombre d'étoiles obtenu.

#### Scenario: Première partie terminée
- **WHEN** le joueur termine une partie
- **THEN** ses étoiles sont conservées dès l'affichage de l'écran de fin

#### Scenario: Résultat moins bon
- **WHEN** le joueur obtient moins d'étoiles que son meilleur résultat
- **THEN** le meilleur résultat reste affiché

#### Scenario: Partie quittée avant la fin
- **WHEN** le joueur quitte une partie non terminée
- **THEN** ses étoiles ne changent pas

### Requirement: Étoiles propres à chaque joueur
Les étoiles d'un joueur MUST NOT modifier ni afficher celles d'un autre joueur.

#### Scenario: Deux joueurs sur le même jeu
- **WHEN** un joueur gagne des étoiles, puis qu'un autre joueur ouvre l'accueil
- **THEN** l'accueil affiche uniquement les étoiles du second joueur

### Requirement: Étoiles retrouvées après fermeture
Les profils et leurs étoiles MUST être conservés après la fermeture ou le rechargement de l'app.

#### Scenario: Rechargement
- **WHEN** le joueur gagne des étoiles, recharge l'app et choisit de nouveau son profil
- **THEN** ses étoiles sont affichées

### Requirement: Données abîmées sans blocage
Des données absentes, illisibles, incomplètes ou d'une version inconnue MUST NOT empêcher l'app de fonctionner.

#### Scenario: Données illisibles
- **WHEN** les données conservées sont illisibles ou d'une version inconnue
- **THEN** l'app s'ouvre sans profil, permet d'en créer un, et garde une copie des anciennes données sur l'appareil

#### Scenario: Données en partie valides
- **WHEN** un profil ou un résultat est invalide parmi d'autres valides
- **THEN** les éléments valides sont conservés et l'élément invalide est ignoré

### Requirement: Jeu possible sans sauvegarde
Si l'appareil refuse d'enregistrer, l'app MUST rester utilisable jusqu'à sa fermeture.

#### Scenario: Enregistrement refusé
- **WHEN** le stockage est désactivé ou plein
- **THEN** le joueur peut créer un profil, jouer et voir ses étoiles pendant la session

### Requirement: Données limitées à l'appareil
L'app MUST NOT envoyer les profils ou les résultats hors de l'appareil.

#### Scenario: Création et partie
- **WHEN** le joueur crée un profil et termine une partie
- **THEN** aucune requête réseau ne contient son nom ou ses résultats
