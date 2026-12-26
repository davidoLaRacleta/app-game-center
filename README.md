# Mes jeux

Application web familiale de petits jeux, pensée d'abord pour l'iPad. La vision complète est dans [docs/SPEC.md](docs/SPEC.md).

Le projet Angular se trouve dans `angular/`. Toutes les commandes npm se lancent depuis ce dossier.

## Lancer l'app

Dans le conteneur de développement :

```bash
cd angular
npm install
npm start
```

L'app est disponible sur le Mac à l'adresse <http://localhost:4200>.

## Ouvrir l'app sur l'iPad

1. Connecter l'iPad et le Mac au même réseau Wi-Fi.
2. Lancer `npm start` dans le conteneur.
3. Dans un terminal **du Mac** (pas du conteneur), afficher l'adresse du Mac :

   ```bash
   ipconfig getifaddr en0
   ```

4. Sur l'iPad, ouvrir dans Safari `http://<adresse du Mac>:4200`, par exemple `http://192.168.1.20:4200`.

### Si la page ne s'ouvre pas

- **Elle ne s'ouvre pas non plus sur le Mac :** vérifier que `npm start` tourne. Si c'est le cas, reconstruire le conteneur : le port 4200 est publié à sa création.
- **La commande `ipconfig` n'affiche rien :** essayer `en1` à la place de `en0`, ou lire l'adresse dans Réglages Système > Wi-Fi > Détails.
- **Elle s'ouvre sur le Mac, mais pas sur l'iPad :**
  - vérifier que l'adresse commence bien par `http://` et non `https://` ;
  - autoriser les connexions entrantes de Docker dans Réglages Système > Réseau > Coupe-feu ;
  - éviter le Wi-Fi « invité » et désactiver l'isolation des appareils dans la box ;
  - couper un éventuel VPN sur le Mac ou sur l'iPad.

Pendant le développement, l'app est visible par tous les appareils du réseau : à réserver au Wi-Fi de la maison.

## Réglages parents

Sur l'écran « Qui joue ? », maintenir l'engrenage en haut à droite pendant 3 secondes. On y règle le volume, on remet à zéro les étoiles d'un joueur ou on le supprime. Les effacements sont définitifs.

## Tester et construire

| Commande | Effet |
|---|---|
| `npm test` | Tests unitaires, une seule fois |
| `npm run test:watch` | Tests unitaires, relancés à chaque modification |
| `npm run e2e` | Tests de bout en bout sur Chromium et WebKit (format iPad), avec le build de production |
| `npm run build` | Build de production dans `angular/dist/` |

Si les navigateurs de test manquent : `npx playwright install --with-deps chromium webkit`.

## Où sont les données ?

Les joueurs, leurs étoiles et la coupure du son sont enregistrés dans le navigateur de l'appareil (`localStorage`). Rien n'est envoyé ailleurs.

- **Chaque adresse a ses propres données.** Les étoiles gagnées sur `http://192.168.1.20:4200` n'apparaissent pas sur une autre adresse, même si seule l'adresse du Mac a changé. Elles ne suivront donc pas sur le site final.
- **Safari peut effacer ces données** après 7 jours d'utilisation sans visite du site.
- **Des données illisibles ne bloquent pas l'app :** elle repart sans joueur et garde l'ancien contenu sous la clé `game-center.backup`.

Pour tout effacer :

- **Sur l'iPad :** dans les réglages de Safari, rubrique Avancé > Données de sites, supprimer l'adresse du Mac.
- **Sur le Mac :** ouvrir la console du navigateur sur la page de l'app, puis recharger la page après cette commande :

  ```js
  localStorage.removeItem('game-center');
  ```

## Ajouter un jeu

Un jeu est un dossier dans `angular/src/app/games/` et une ligne dans le registre. Rien d'autre n'est à modifier. Le jeu `music-memory` sert d'exemple pour un jeu calme, `food-rugby` pour un jeu d'action :

```
games/music-memory/
  index.ts                      définition du jeu : titre, icône, couleur, modes
  create-music-memory-game.ts   crée le jeu Phaser et le relie au contrat
  logic/                        règles, sans Phaser ni Angular, avec leurs tests
  scenes/                       une scène Phaser par mode : affichage et réactions
games/shared/                   code commun à tous les jeux
```

1. **Décrire le jeu** dans `games/<mon-jeu>/index.ts` avec un objet `GameDefinition`. Il lui faut un `id` unique et au moins un mode. Les icônes sont des tracés SVG (attribut `d`) dessinés dans un carré de 24 × 24. Le titre du jeu reste dans ce fichier ; les textes communs sont dans `core/texts.ts`.
2. **Charger le jeu à la demande** : `load` utilise `import()`, et `index.ts` n'importe jamais Phaser directement. L'accueil reste ainsi léger.
3. **Créer le jeu** dans une fonction qui reçoit un `GameContext` et renvoie `pause`, `resume` et `destroy`. `createPhaserGame` (`games/shared/phaser-game.ts`) fait presque tout :
   - il règle Phaser pour l'écran commun, le clavier, une image nette sur l'iPad et des durées justes ;
   - chaque scène appelle `fitToScreen` dans `create()` : elle travaille alors en pixels CSS et se replace à chaque rotation.
4. **Jouer** :
   - les sons passent par `context.audio.playNote(...)`, ou `playSlide(...)` pour un son qui glisse d'une hauteur à une autre ;
   - la fin de partie s'annonce avec `context.onFinish(...)` ;
   - les boutons maison et son, la pause et l'écran de fin sont fournis par l'app.
5. **Inscrire le jeu** dans `core/game-registry.ts` :

   ```ts
   export const GAMES: readonly GameDefinition[] = [musicMemoryGame, monJeu];
   ```

Un jeu n'importe jamais le code d'un autre jeu (ce qui sert à plusieurs va dans `games/shared/`), et n'utilise ni `localStorage` ni le routeur Angular. Les règles du jeu vont dans un dossier `logic/`, sans Phaser ni Angular, pour être testées seules.

Playwright ne voit pas le contenu d'un canvas. Pour tester un jeu de bout en bout, sa scène publie son état avec `publishForTests` (`core/test-access.ts`), qui ne fait rien en dehors des tests. Un jeu où le temps compte peut aussi publier `advance(ms)`, pour qu'un test n'attende pas une partie entière.
