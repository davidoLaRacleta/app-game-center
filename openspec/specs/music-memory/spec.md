# music-memory Specification

## Purpose

Fait travailler l'oreille et la mémoire avec les notes de la gamme, dans des parties courtes et jamais punitives, jouables sans savoir lire.

## Requirements

### Requirement: Identité des notes
Chaque note de la gamme de do majeur MUST garder partout dans le jeu la même couleur, le même symbole et le même nom français.

#### Scenario: Les deux do
- **WHEN** le do grave et le do aigu sont visibles
- **THEN** leurs couleurs sont de la même famille et leurs symboles sont différents

#### Scenario: Reconnaissance sans la couleur
- **WHEN** deux notes différentes sont visibles
- **THEN** leurs symboles suffisent à les distinguer

### Requirement: Distribution des paires
Une partie MUST distribuer, face cachée et dans un ordre aléatoire, 6 cartes en facile et 12 en moyen et en difficile, chaque note choisie figurant sur exactement deux cartes.

#### Scenario: Nouvelle partie
- **WHEN** le joueur lance ou relance une partie
- **THEN** les cartes sont mélangées de nouveau et toutes face cachée

#### Scenario: Notes faciles à distinguer
- **WHEN** une partie commence en facile ou en difficile
- **THEN** deux notes de cette partie sont toujours séparées d'au moins un ton

### Requirement: Retourner une carte
Retourner une carte MUST jouer sa note et, en facile et en moyen, montrer sa couleur, son symbole et son nom.

#### Scenario: Première carte en facile
- **WHEN** le joueur retourne une carte en facile ou en moyen
- **THEN** sa note est jouée, et sa couleur, son symbole et son nom s'affichent

#### Scenario: Réécouter la carte retournée
- **WHEN** le joueur active de nouveau la seule carte retournée
- **THEN** sa note est rejouée et aucun essai n'est compté

### Requirement: Niveau difficile au son seul
En difficile, toutes les cartes retournées MUST montrer la même image, y compris les paires trouvées.

#### Scenario: Deux notes différentes en difficile
- **WHEN** le joueur retourne deux cartes de notes différentes
- **THEN** rien d'autre que le son ne les distingue

### Requirement: Paire trouvée
Deux cartes de la même note MUST rester visibles et être marquées comme trouvées, sans dépendre de la seule couleur.

#### Scenario: Paire trouvée
- **WHEN** la seconde carte retournée a la même note que la première
- **THEN** les deux cartes restent visibles et marquées, et le joueur peut continuer aussitôt

### Requirement: Paire manquée sans punition
Deux cartes différentes MUST se retourner face cachée après environ 1 seconde, sans son ni message négatif.

#### Scenario: Cartes différentes
- **WHEN** la seconde carte retournée a une autre note
- **THEN** les deux cartes restent visibles environ 1 seconde, puis se cachent

#### Scenario: Appuis pendant l'attente
- **WHEN** le joueur active d'autres cartes pendant cette seconde
- **THEN** elles ne réagissent pas et aucun essai n'est compté

### Requirement: Étoiles selon les essais
Une partie terminée MUST rapporter 1 à 3 étoiles selon le nombre de paires de cartes retournées et le niveau, et toujours au moins 1.

#### Scenario: Peu d'essais
- **WHEN** le joueur trouve toutes les paires sans dépasser la limite d'essais des 3 étoiles
- **THEN** la partie rapporte 3 étoiles

#### Scenario: Beaucoup d'essais
- **WHEN** le joueur trouve toutes les paires après un très grand nombre d'essais
- **THEN** la partie rapporte 1 étoile

### Requirement: Fin de partie joyeuse
Quand la dernière paire est trouvée, le jeu MUST jouer une courte suite de notes montantes avant l'écran de fin.

#### Scenario: Dernière paire
- **WHEN** le joueur trouve la dernière paire
- **THEN** les notes sont jouées, puis l'écran de fin s'affiche avec les étoiles

### Requirement: Cartes adaptées à l'écran
Les cartes MUST rester entièrement visibles, nettes, d'au moins 64 px de côté et hors des boutons communs, en paysage comme en portrait.

#### Scenario: Rotation en cours de partie
- **WHEN** l'iPad est tourné pendant une partie
- **THEN** les cartes sont replacées dans le même ordre et gardent leur état

#### Scenario: Écran haute densité
- **WHEN** le jeu s'affiche sur l'écran d'un iPad
- **THEN** les symboles et les noms sont dessinés à la densité de l'écran, sans flou

### Requirement: Cartes utilisables avec chaque commande
Toutes les cartes MUST être utilisables à la souris, au toucher et au clavier.

#### Scenario: Partie au clavier
- **WHEN** le joueur utilise les flèches, puis Entrée ou Espace
- **THEN** un cadre visible se déplace de carte en carte et la carte encadrée se retourne

### Requirement: Mouvements réduits
Si l'appareil demande de réduire les animations, les cartes MUST changer de face sans mouvement.

#### Scenario: Préférence active
- **WHEN** la préférence est active et que le joueur retourne une carte
- **THEN** l'autre face apparaît directement et les règles du jeu restent les mêmes
