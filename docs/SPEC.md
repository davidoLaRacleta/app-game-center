# SPEC : app de petits jeux vidéo pour enfants

> Document de référence du projet. Les passages marqués **[décidé]** complètent ou corrigent la première version de la spec.

## 1. Objectif

Créer une application web familiale regroupant plusieurs petits jeux, développée sur un MacBook Pro et jouable dans un navigateur. L'iPad (Safari) est l'appareil principal, le Mac vient ensuite.

- **Joueurs :** deux enfants de 5 et 7 ans. Le plus jeune commence à lire.
- **Développeur :** leur père, à l'aise avec Angular et TypeScript, débutant en développement de jeux. Le code doit rester lisible et facile à étendre.
- **Premier jeu :** un memory musical.
- **Jeux suivants :** une course de rugby, puis un jeu de plateforme. Ils ne font pas partie de la v1.

## 2. Principes

1. **Jouable sans lire :** chaque action repose sur une icône, une couleur ou un son. Le texte est un complément.
2. **Jamais punitif :** pas de « perdu », pas de vies, pas de son agressif. Une erreur donne un retour doux et on réessaie.
3. **Parties courtes :** 2 à 5 minutes.
4. **Aucune collecte de données :** pas de compte, de publicité, de traceur, d'achat ni de lien externe.
5. **Simple d'abord :** ne pas ajouter de dépendance ou d'abstraction sans besoin immédiat.

## 3. Choix techniques

| Sujet | Choix |
|---|---|
| Interface (accueil, profils, choix du mode, fin de partie, réglages) | Angular, composants standalone, signals |
| Jeux | Phaser |
| Langage | TypeScript en mode strict |
| Sons | Web Audio API, notes synthétisées dans le code |
| Sauvegarde | `localStorage`, derrière un service dédié |
| Backend | Aucun |
| Hébergement | Site statique |

- Utiliser les dernières versions stables, compatibles entre elles. Consulter la documentation officielle de Phaser avant d'utiliser son API : elle varie selon les versions majeures.
- **[décidé]** Versions de départ : Angular 22.3, Phaser 4.3, TypeScript 6.0, Node 24.
- **[décidé]** Le projet Angular se trouve dans `/workspace/angular`.
- Charger Phaser et chaque jeu en lazy loading, pour que l'accueil reste léger.
- La boucle de jeu de Phaser ne doit pas déclencher la détection de changements d'Angular. **[décidé]** Angular fonctionne sans zone.js.

## 4. Architecture

```
angular/src/app/
  core/
    game-registry.ts       liste des jeux disponibles
    game.model.ts          contrat commun à tous les jeux
    storage.service.ts     seul point d'accès à localStorage
    profile.service.ts     profils et joueur actif
    audio.service.ts       notes, effets, volume, coupure du son
  shell/
    profiles/              choix du joueur
    home/                  grille des jeux
    game-menu/             choix du mode et du niveau [décidé]
    game-host/             monte et détruit un jeu Phaser, écran de fin
    settings/              réglages, réservés aux parents
  games/
    music-memory/
      logic/               règles pures, sans Phaser ni Angular
      scenes/              scènes Phaser
      index.ts             définition exportée du jeu
```

### Contrat d'un jeu

À adapter si nécessaire, en gardant l'esprit.

**[décidé]** Chaque jeu déclare ses modes. L'interface Angular affiche le choix du mode et du niveau avant le lancement, et le mode figure dans le contexte et dans le résultat. S'il n'y a qu'un mode, le choix du mode n'est pas affiché.

```ts
export type Difficulty = 'easy' | 'medium' | 'hard';

export interface GameMode {
  id: string;
  title: string;
  icon: string;
}

export interface GameResult {
  gameId: string;
  modeId: string;
  difficulty: Difficulty;
  stars: 1 | 2 | 3;
  durationMs: number;
}

export interface GameContext {
  parent: HTMLElement;
  modeId: string;
  difficulty: Difficulty;
  audio: GameAudio; // interface exposée par AudioService
  onFinish(result: GameResult): void;
  onExit(): void;
}

export interface GameInstance {
  pause(): void;
  resume(): void;
  destroy(): void;
}

export interface GameDefinition {
  id: string;
  title: string;
  icon: string;
  color: string;
  modes: readonly GameMode[]; // au moins un
  load(): Promise<(context: GameContext) => GameInstance>;
}
```

### Règles

- Ajouter un jeu revient à créer un dossier dans `games/` et une entrée dans `game-registry.ts`, sans rien modifier d'autre.
- Un jeu n'importe jamais le code d'un autre jeu.
- Un jeu n'accède jamais directement à `localStorage` ni au routeur Angular.
- La logique est séparée de l'affichage afin d'être testable sans navigateur.
- Quitter un jeu libère toutes ses ressources : instance Phaser, sons, minuteries et écouteurs.

## 5. Écrans

**[décidé]** Enchaînement : profils → accueil → mode et niveau → jeu → fin de partie. Tous ces écrans sont en Angular, sauf le jeu lui-même.

### Choix du joueur
- De grandes cartes avec un avatar et un prénom ou un surnom.
- Création d'un profil : un nom, et un avatar parmi au moins 8 animaux dessinés simplement.
- Le nombre de profils n'est pas figé.

### Accueil
- Une grille de grandes tuiles colorées, une par jeu, avec les étoiles gagnées par le joueur actif.
- Un accès permanent au changement de joueur.

### Mode et niveau [décidé]
- De grandes icônes pour les modes déclarés par le jeu, puis pour les trois niveaux, compréhensibles sans lire.

### Jeu
- Plein cadre, avec un bouton maison et un bouton son toujours visibles. **[décidé]** Ces boutons sont en Angular, communs à tous les jeux.
- Fin de partie : animation joyeuse, étoiles, et deux gros boutons, rejouer et accueil. **[décidé]** Écran Angular, commun à tous les jeux.
- Mise en pause automatique quand l'onglet est masqué.

### Réglages parents
- Accès par un appui maintenu de 3 secondes, pour éviter les ouvertures accidentelles.
- Volume, suppression d'un profil et remise à zéro des scores, avec confirmation.

## 6. Jeu n° 1 : memory musical

Le jeu déclare deux modes, représentés par deux grandes icônes.

### Mode A : les paires de sons
- Des cartes face cachée. Chaque carte retournée joue une note et montre un symbole coloré.
- Deux cartes identiques restent visibles. Sinon, elles se retournent après environ 1 seconde.
- Pendant cette seconde, les autres cartes ne réagissent pas.

| Niveau | Cartes | Indices |
|---|---|---|
| Facile | 6 | Son, couleur et symbole |
| Moyen | 12 | Son, couleur et symbole |
| Difficile | 12 | Son seul : l'image est la même sur toutes les cartes |

### Mode B : répète la mélodie
- Des touches colorées jouent une séquence que l'enfant reproduit.
- La séquence s'allonge d'une note à chaque réussite.
- En cas d'erreur, la même séquence est rejouée, plus lentement, sans pénalité visible.
- Un bouton oreille permet de réécouter à volonté.

| Niveau | Touches | Longueur de départ | Longueur à atteindre |
|---|---|---|---|
| Facile | 4 | 2 | 5 |
| Moyen | 6 | 3 | 7 |
| Difficile | 8 (gamme complète) | 3 | 9 |

### Notes
- Gamme de do majeur, avec un timbre doux et sans clic au début ni à la fin du son.
- Noms affichés en français : do, ré, mi, fa, sol, la, si, do.
- Une note garde la même couleur et le même symbole dans les deux modes.
- **[décidé]** Les deux « do » ont une couleur de la même famille, mais des symboles différents.

### Étoiles
- Une partie terminée rapporte toujours au moins 1 étoile.
- La 2e et la 3e dépendent du nombre d'essais. Les seuils sont des constantes regroupées dans un seul fichier.
- Seul le meilleur résultat par joueur, mode et niveau est conservé.

## 7. Contraintes transverses

- **Commandes :** souris, tactile et clavier (flèches, Entrée ou Espace pour valider, Échap pour quitter). Tout est faisable avec chacun des trois. **[décidé]** Le clavier est intégré à chaque écran dès sa création ; l'étape 5 le vérifie.
- **Écrans :** iPad en paysage d'abord, puis plein écran du MacBook. En portrait sur iPad, l'affichage reste utilisable.
- **Zones tactiles :** 64 px minimum, bien espacées.
- **Accessibilité :** une couleur est toujours doublée d'un symbole, sauf au niveau « son seul ». Respecter `prefers-reduced-motion`.
- **Audio :** ne démarrer qu'après un premier geste du joueur, comme l'exigent les navigateurs, en particulier Safari sur iPad.
- **Fluidité :** viser 60 images par seconde.
- **Langue :** interface en français, textes regroupés dans un seul fichier.
- **Graphismes :** formes et illustrations originales, dessinées dans le code ou en SVG. Aucun personnage existant ni média sous droits.
- **Sauvegarde :** données versionnées. Des données absentes ou corrompues ne doivent jamais bloquer l'app.

### Priorité iPad
- Concevoir chaque écran d'abord pour le tactile et le format paysage.
- À chaque étape, fournir la commande pour ouvrir l'app sur l'iPad via le même réseau Wi-Fi, et une courte liste de points à y vérifier dans Safari.
- Dans les jeux, empêcher le zoom, le défilement et la sélection de texte involontaires.
- Tenir compte des marges de sécurité de l'écran et de la rotation en cours de partie.
- Rétablir le son après une mise en veille ou un changement d'app.
- Aucune action ne dépend du survol de la souris.
- Téléphone Android : non optimisé en v1, mais éviter les tailles fixes qui empêcheraient de l'ajouter ensuite.

### Limites connues de Safari [décidé]
- Safari peut effacer `localStorage` après 7 jours d'utilisation sans visite du site. Pour l'usage réel, installer l'app sur l'écran d'accueil.
- L'app installée a son propre stockage : les étoiles gagnées avant dans Safari ne sont pas reprises.
- Le mode hors connexion exige HTTPS : il se vérifie à l'étape 6, chez l'hébergeur, et non par le Wi-Fi local.

## 8. Tests

- Tests unitaires sur la logique du jeu : mélange, détection des paires, séquences, calcul des étoiles.
- Tests unitaires sur la sauvegarde, dont le cas de données corrompues.
- Un test de bout en bout : créer un profil, terminer une partie facile, retrouver ses étoiles après rechargement.
- Exécuter le test de bout en bout sur WebKit avec un format iPad, en plus de Chromium. Cela ne remplace pas l'essai sur le véritable iPad.
- Prévoir un générateur aléatoire injectable pour rendre les tests reproductibles.
- **[décidé]** Playwright ne voit pas les éléments dessinés dans un canvas. À partir de l'étape 3, les jeux exposent leurs positions en mode test uniquement.

## 9. Étapes de réalisation

S'arrêter à la fin de chaque étape pour validation, avec l'app qui compile et les tests au vert. **[décidé]** Chaque étape correspond à un change OpenSpec.

1. **Socle :** projet Angular, routes, contrat de jeu, registre, et un jeu factice qui valide le montage et la destruction de Phaser. Il joue un son au toucher et est testé sur l'iPad.
2. **Profils et accueil :** choix du joueur, grille des jeux, choix du mode et du niveau, sauvegarde.
3. **Audio et mode A :** service audio, puis paires de sons sur les trois niveaux.
4. **Mode B :** répétition de mélodie sur les trois niveaux.
5. **Finitions :** réglages parents, animations, vérification du clavier, vérification complète sur l'iPad.
6. **Mise en ligne :** installation possible sur l'écran d'accueil (PWA), jeu hors connexion, build statique. Proposer deux ou trois hébergeurs gratuits et attendre le choix avant de déployer.

## 10. Critères d'acceptation de la v1

- [ ] Un enfant qui ne lit pas peut choisir son profil et lancer une partie seul.
- [ ] Les deux modes fonctionnent aux trois niveaux, à la souris, au tactile et au clavier.
- [ ] Sur l'iPad, le son fonctionne, y compris après une mise en veille, et aucun geste ne fait zoomer ou défiler le jeu.
- [ ] Les étoiles sont conservées après fermeture du navigateur, séparément pour chaque joueur.
- [ ] Entrer et sortir d'un jeu 10 fois de suite ne laisse ni son résiduel ni canvas orphelin.
- [ ] Appuyer très vite ou à plusieurs doigts ne bloque pas la partie.
- [ ] Le jeu factice de l'étape 1 a été retiré.
- [ ] Le README explique comment lancer l'app, la tester et ajouter un jeu.

## 11. Hors périmètre de la v1

Backend, comptes en ligne, synchronisation entre appareils, multijoueur, optimisation pour téléphone, course de rugby et jeu de plateforme.

## 12. Consignes pour Claude Code

- Lire toute la spec, puis présenter un plan court pour l'étape 1 avant d'écrire du code.
- Poser une question si un point est ambigu et change l'architecture. Sinon, choisir l'option la plus simple et la signaler.
- Ne pas commencer une étape sans validation de la précédente.
- Expliquer brièvement les notions propres à Phaser (scène, boucle de jeu, tween) lors de leur première utilisation.
- Écrire le code en anglais et les textes affichés en français.
- Faire un commit par étape, avec un message clair.
