# Spec Delta

## ADDED Requirements

### Requirement: Touches de la mélodie
Le mode mélodie MUST afficher, de la plus grave à la plus aiguë, 4 touches en facile, 6 en moyen et les 8 notes de la gamme en difficile, avec la couleur, le symbole et le nom de chaque note.

#### Scenario: Même note dans les deux modes
- **WHEN** une note apparaît dans le mode mélodie
- **THEN** elle a la même couleur, le même symbole et le même nom que dans le mode des paires

### Requirement: Écoute de la séquence
Le jeu MUST jouer la séquence note par note en mettant en évidence la touche de chaque note, sans dépendre de la seule couleur.

#### Scenario: Début de partie
- **WHEN** une partie commence
- **THEN** une nouvelle séquence aléatoire est jouée, de 2 notes en facile et de 3 en moyen et en difficile

#### Scenario: Son coupé
- **WHEN** la séquence est jouée alors que le son est coupé
- **THEN** les touches mises en évidence suffisent à la reproduire

### Requirement: Tour de jeu visible
L'écran MUST distinguer sans texte le moment d'écouter du moment de jouer.

#### Scenario: Appuis pendant l'écoute
- **WHEN** le joueur active des touches pendant que la séquence est jouée
- **THEN** elles ne réagissent pas et aucune erreur n'est comptée

#### Scenario: Au joueur
- **WHEN** la dernière note de la séquence a été jouée
- **THEN** les touches montrent qu'elles sont utilisables, et chacune joue sa note quand elle est activée

### Requirement: Séquence qui s'allonge
Une séquence reproduite MUST être suivie de la même séquence, allongée d'une note, jusqu'à la longueur finale : 5 notes en facile, 7 en moyen et 9 en difficile.

#### Scenario: Séquence réussie
- **WHEN** le joueur reproduit une séquence plus courte que la longueur finale
- **THEN** le jeu rejoue les mêmes notes dans le même ordre, suivies d'une nouvelle

#### Scenario: Longueur finale réussie
- **WHEN** le joueur reproduit la séquence de longueur finale
- **THEN** une courte suite de notes montantes est jouée, puis l'écran de fin s'affiche avec les étoiles

### Requirement: Erreur sans punition
Après une mauvaise note, le jeu MUST rejouer la même séquence plus lentement, sans son ni message négatif et sans la raccourcir.

#### Scenario: Mauvaise touche
- **WHEN** le joueur active une touche qui n'est pas la note attendue
- **THEN** la touche joue sa propre note, puis la même séquence est rejouée plus lentement et le joueur la reprend depuis le début

#### Scenario: Retour à la vitesse normale
- **WHEN** le joueur réussit une séquence rejouée lentement
- **THEN** la séquence suivante est jouée à la vitesse normale

### Requirement: Réécoute à volonté
Un bouton oreille d'au moins 64 px MUST rejouer la séquence entière pendant le tour du joueur, sans limite et sans compter d'erreur.

#### Scenario: Réécoute au milieu d'une réponse
- **WHEN** le joueur active le bouton oreille après avoir reproduit une partie de la séquence
- **THEN** la séquence est rejouée en entier et le joueur la reprend depuis le début

#### Scenario: Oreille pendant l'écoute
- **WHEN** le joueur active le bouton oreille pendant que la séquence est jouée
- **THEN** la séquence en cours continue sans se superposer à une autre

### Requirement: Étoiles de la mélodie
Une mélodie terminée MUST rapporter 1 à 3 étoiles selon le nombre d'erreurs et le niveau, et toujours au moins 1.

#### Scenario: Sans erreur
- **WHEN** le joueur termine la partie sans se tromper
- **THEN** la partie rapporte 3 étoiles

#### Scenario: Beaucoup d'erreurs
- **WHEN** le joueur termine la partie après un très grand nombre d'erreurs
- **THEN** la partie rapporte 1 étoile

### Requirement: Touches adaptées à l'écran
Les touches et le bouton oreille MUST rester entièrement visibles, nets, d'au moins 64 px de côté et hors des boutons communs, en paysage comme en portrait.

#### Scenario: Rotation pendant une séquence
- **WHEN** l'iPad est tourné pendant l'écoute ou pendant la réponse
- **THEN** les touches sont replacées dans le même ordre et la partie continue là où elle en était

### Requirement: Mélodie jouable avec chaque commande
Les touches et le bouton oreille MUST être utilisables à la souris, au toucher et au clavier.

#### Scenario: Mélodie au clavier
- **WHEN** le joueur utilise les flèches, puis Entrée ou Espace
- **THEN** un cadre visible se déplace entre les touches et le bouton oreille, et l'élément encadré est activé

### Requirement: Mélodie sans mouvement
Si l'appareil demande de réduire les animations, les touches MUST être mises en évidence sans mouvement.

#### Scenario: Préférence active en mélodie
- **WHEN** la préférence est active et qu'une séquence est jouée
- **THEN** chaque touche est mise en évidence sans changer de taille ni de place
