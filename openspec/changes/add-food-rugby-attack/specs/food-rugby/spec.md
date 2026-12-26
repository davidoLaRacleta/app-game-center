# Spec Delta

## Purpose

Offre un jeu d'action drôle et jamais punitif, où des aliments marquent des essais en évitant des défenseurs, jouable sans savoir lire dès 5 ans.

## ADDED Requirements

### Requirement: Choix du personnage
Avant chaque partie, le jeu MUST proposer la saucisse, le brocoli et l'œuf avec de grands dessins, sans que ce choix change la difficulté.

#### Scenario: Personnage choisi
- **WHEN** le joueur active un personnage
- **THEN** la course commence avec ce personnage

### Requirement: Course vers l'essai
Le personnage MUST courir tout seul vers l'en-but, et la partie MUST se terminer après 5 essais marqués.

#### Scenario: Essai marqué
- **WHEN** le personnage atteint la ligne d'essai
- **THEN** l'essai est fêté, l'affichage montre un essai de plus, puis une nouvelle course commence

#### Scenario: Cinquième essai
- **WHEN** le joueur marque son cinquième essai
- **THEN** l'écran de fin s'affiche avec les étoiles

### Requirement: Diriger par couloirs
Dans le mode des couloirs, le personnage MUST rejoindre celui des trois couloirs que le joueur touche.

#### Scenario: Couloir touché
- **WHEN** le joueur touche un autre couloir
- **THEN** le personnage s'y décale aussitôt et y reste

### Requirement: Diriger librement
Dans le mode de course libre, le personnage MUST suivre la position horizontale du doigt ou de la souris enfoncée, sans sortir du terrain.

#### Scenario: Doigt levé
- **WHEN** le joueur lève le doigt
- **THEN** le personnage continue tout droit

### Requirement: Défenseurs toujours évitables
Chaque groupe de défenseurs MUST laisser un moyen de passer et le temps de l'atteindre, à tous les niveaux et dans les deux modes.

#### Scenario: Niveaux
- **WHEN** le joueur passe de facile à moyen, puis à difficile
- **THEN** les défenseurs arrivent plus vite et plus nombreux, et en difficile certains changent de direction

### Requirement: Équipe adverse
Les défenseurs d'une partie MUST porter le maillot et le bandeau d'une même équipe, tirée au sort parmi la France, la Nouvelle-Zélande, l'Afrique du Sud, l'Australie, l'Angleterre, le pays de Galles, l'Écosse, l'Irlande et l'Italie, sans changer la difficulté.

#### Scenario: Nouvelle partie
- **WHEN** une partie commence
- **THEN** une équipe est tirée au sort, et tous les défenseurs, gros compris, portent ses couleurs jusqu'à la fin

### Requirement: Plaquage sans punition
Un plaquage MUST déclencher un gag propre au personnage, puis laisser la course reprendre plus loin, sans retirer d'essai ni afficher d'échec.

#### Scenario: Personnage plaqué
- **WHEN** un défenseur touche le porteur du ballon
- **THEN** le gag est joué, puis la course reprend sans défenseur à portée immédiate

### Requirement: Passe au copain
En moyen et en difficile, un copain MUST courir à côté du porteur, et une passe MUST lui donner le ballon et la direction du jeu.

#### Scenario: Passe
- **WHEN** le joueur touche le copain
- **THEN** le copain reçoit le ballon et c'est lui que le joueur dirige

#### Scenario: Gros défenseur
- **WHEN** un gros défenseur poursuit le porteur et que le joueur fait une passe
- **THEN** le gros défenseur continue vers l'ancien porteur et ne plaque personne

#### Scenario: Passe suggérée
- **WHEN** un gros défenseur poursuit le porteur
- **THEN** le copain est mis en évidence, sans texte

#### Scenario: Niveau facile
- **WHEN** le joueur joue en facile
- **THEN** il n'y a ni copain ni gros défenseur

### Requirement: Étoiles selon les plaquages
Une partie terminée MUST rapporter 1 à 3 étoiles selon le nombre de plaquages et le niveau, et toujours au moins 1.

#### Scenario: Aucun plaquage
- **WHEN** le joueur termine sans être plaqué
- **THEN** la partie rapporte 3 étoiles

#### Scenario: Beaucoup de plaquages
- **WHEN** le joueur termine après un très grand nombre de plaquages
- **THEN** la partie rapporte 1 étoile

### Requirement: Terrain adapté à l'écran
Le terrain MUST rester net et entièrement visible en paysage comme en portrait, avec des personnages et des couloirs d'au moins 64 px de large.

#### Scenario: Rotation pendant la course
- **WHEN** l'iPad est tourné pendant une course
- **THEN** le terrain s'adapte et la course continue dans le même état

### Requirement: Rugby jouable avec chaque commande
Le choix du personnage, la course et la passe MUST être utilisables à la souris, au toucher et au clavier.

#### Scenario: Course au clavier
- **WHEN** le joueur utilise les flèches gauche et droite, puis Entrée ou Espace
- **THEN** le personnage se déplace, puis fait une passe

### Requirement: Rugby avec mouvements réduits
Si l'appareil demande de réduire les animations, les gags et les fêtes MUST rester compréhensibles sans rebond ni rotation continue.

#### Scenario: Plaquage avec la préférence active
- **WHEN** le personnage est plaqué
- **THEN** il apparaît directement couché, puis la course reprend
