# Design

## Context

Voir `proposal.md` pour la motivation. Points de l'existant qui orientent la conception :

- `AudioService` a un gain principal, à 0 ou 1 selon la coupure du son. Un volume s'y ajoute naturellement.
- `parseSaveData` accepte la version 1, ignore les champs inconnus et remplace les éléments invalides.
- `ProfileService` ne sait que créer un joueur et enregistrer des étoiles. `active` vaut `undefined` si le joueur n'existe plus.
- `ArrowNavigation` déclenche un clic avec Entrée ou Espace, et laisse leur effet habituel aux champs de saisie.
- Le choix du joueur est le seul écran commun à toute la famille, et n'a aucun bouton dans ses coins.
- Les étoiles de l'écran de fin s'animent déjà, sauf si les mouvements sont réduits.

## Goals / Non-Goals

**Goals:**
- Empêcher les ouvertures accidentelles par un enfant de 5 ans.
- Garder la sauvegarde lisible par la version actuelle de l'app.

**Non-Goals:**
- Un code parental : l'appui maintenu protège des accidents, pas d'un enfant décidé.
- Une remise à zéro de tous les joueurs à la fois : l'action par joueur suffit pour une famille et limite les erreurs.
- De nouvelles animations dans le jeu lui-même.

## Decisions

### 1. Emplacement
Un bouton engrenage dans le coin haut droit du choix du joueur. Les parents y accèdent depuis l'accueil par l'avatar.

**Alternative :** l'accueil. Rejetée : son coin droit est occupé par l'avatar, et les réglages concernent tous les joueurs.

### 2. Appui maintenu
Un composant `HoldButton` démarre une minuterie de 3 secondes sur `pointerdown`, ou sur `keydown` d'Entrée ou d'Espace sans répétition. Il l'annule sur `pointerup`, `pointerleave`, `pointercancel`, `keyup`, perte de focus ou page masquée, et à la destruction. Un anneau CSS se remplit pendant l'appui. Le clic simple n'a pas d'effet.

Le menu contextuel et la sélection de Safari sont bloqués sur ce bouton, car un appui long les déclenche.

### 3. Route protégée
`/settings` a une garde qui n'accepte que la navigation lancée par l'appui maintenu, reconnue à l'option `info` du routeur. Un rechargement ou une adresse tapée renvoie donc au choix du joueur. Rien n'est à mémoriser ni à remettre à zéro.

### 4. Volume
- `SaveData` reçoit `volume`, de 0,1 à 1. **La version reste 1** : l'absence du champ donne 1, et l'ancien code l'ignore.
- Le gain principal vaut `muted ? 0 : volume`.
- Le réglage est un `<input type="range">` natif de 10 % en 10 %, utilisable au doigt et aux flèches. Une note est jouée à la fin de chaque changement.
- Le bouton son habituel est placé à côté : le parent voit que le son est coupé et peut le rétablir.

Le volume maximal est celui d'aujourd'hui : le réglage ne peut que baisser le son, sans risque de saturation.

### 5. Joueurs
`ProfileService` reçoit `remove(id)` et `resetStars(id)`. Supprimer le joueur actif le désélectionne. Chaque joueur a une ligne avec son avatar, son nom, son total d'étoiles et les deux actions. Cet écran s'adresse aux parents : les actions sont écrites en toutes lettres.

Le total compte toutes les étoiles sauvegardées du joueur, y compris celles d'un jeu retiré, puisque tout est effacé.

### 6. Confirmation
Un `<dialog>` natif ouvert avec `showModal()` : il retient le focus, bloque le reste de l'écran et gère Échap. « Annuler » reçoit le focus. L'écran ignore Échap et les flèches tant que le dialogue est ouvert.

**Alternative :** `confirm()` du navigateur. Rejetée : son texte est petit, son apparence varie, et il peut être bloqué dans une app installée.

### 7. Confettis
Un composant `Confetti` affiche environ 40 rectangles colorés, animés en CSS par `transform` et `opacity`, pendant 3 secondes environ. Il est placé derrière les étoiles et les boutons, ne reçoit aucun appui et est masqué aux lecteurs d'écran. Avec `prefers-reduced-motion`, il n'est pas affiché.

**Alternative :** des particules Phaser. Rejetée : l'écran de fin est commun à tous les jeux et appartient à Angular.

### 8. Retour à l'appui
Une règle CSS commune sur `:active` réduit légèrement l'élément. Avec les mouvements réduits, elle l'assombrit à la place. Safari sur iPad n'applique `:active` que si la page écoute le toucher : les écouteurs de geste d'`AudioService` sur le document devraient suffire, à vérifier sur l'iPad.

### 9. Vérification de la v1
Chaque critère de la section 10 de `docs/SPEC.md` est associé à un test ou à un point de la liste iPad. Les manques trouvés sont corrigés dans ce change s'ils sont petits ; sinon ils sont signalés avant d'aller plus loin.

| Critère | Vérifié par |
|---|---|
| Un enfant qui ne lit pas joue seul | iPad, avec les enfants |
| Deux modes, trois niveaux, trois commandes | `music-memory.spec.ts`, `melody.spec.ts`, `game.spec.ts`, parcours au clavier de `settings.spec.ts` |
| Son après une mise en veille, sans zoom ni défilement | `audio.service.spec.ts` et `game-host.component.spec.ts` pour le mécanisme, iPad pour le résultat |
| Étoiles conservées et séparées | `profiles.spec.ts` |
| 10 entrées et sorties sans résidu | `game.spec.ts`, et sortie pendant une séquence dans `melody.spec.ts` |
| Appuis rapides ou à plusieurs doigts | `game.spec.ts` pour les paires, `melody.spec.ts` pour la mélodie (test manquant, ajouté ici) ; iPad pour plusieurs doigts |
| Jeu factice retiré | étape 3 |
| README | relu à chaque étape |

## Risks / Trade-offs

- [Un appui de 3 secondes peut ouvrir un menu ou une loupe de Safari] → Décision 2, puis essai sur l'iPad.
- [Un enfant de 7 ans peut découvrir l'appui maintenu] → Accepté ; la confirmation protège les étoiles.
- [Une suppression est définitive] → La confirmation le dit et nomme le joueur.
- [Les confettis peuvent saccader] → Seulement `transform` et `opacity` ; fluidité à vérifier sur l'iPad.

## Migration Plan

Aucune migration. Retour arrière : annuler le commit ; l'ancien code ignore le champ `volume`.
