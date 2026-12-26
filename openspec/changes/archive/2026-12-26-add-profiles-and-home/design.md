# Design

## Context

Voir `proposal.md` pour la motivation. Points du code actuel qui orientent la conception :

- La route `/play/:gameId/:modeId/:difficulty` et son garde existent et ne changent pas de forme. L'accueil construit aujourd'hui un lien direct vers le premier mode en `easy`.
- `GameHost` ne retient déjà que le premier `onFinish` d'une partie : c'est le point naturel d'enregistrement.
- `ArrowNavigation` écoute les flèches sur tout le document et les intercepte, même dans un champ de texte.
- Sur l'iPad en développement, l'app est servie en HTTP par une adresse du réseau local. Ce n'est pas un contexte sécurisé : `crypto.randomUUID` n'y existe pas.
- Les tests de bout en bout actuels ouvrent l'accueil et le jeu sans joueur.

## Goals / Non-Goals

**Goals:**
- Un seul endroit lit, valide et écrit les données.
- Ajouter un jeu ne demande toujours aucune modification hors de `game-registry.ts`.

**Non-Goals:**
- Construire un système de migration : il n'existe qu'une version. Le numéro de version suffit à en ajouter un plus tard.
- Synchroniser plusieurs onglets ouverts en même temps.

## Decisions

### 1. Un seul document versionné
Tout est sous une clé unique de `localStorage` :

```ts
interface SaveData {
  version: 1;
  muted: boolean;
  profiles: {
    id: string;
    name: string;
    avatarId: string;
    stars: Record<string, 1 | 2 | 3>; // clé "gameId/modeId/difficulty"
  }[];
}
```

`stars` ne contient que les niveaux terminés.
**Alternative :** une clé par profil. Rejetée : plusieurs écritures à garder cohérentes, pour très peu de données.

### 2. Séparer lecture brute, validation et métier
- `core/save-data.ts` : fonctions pures. `parseSaveData(raw)` valide champ par champ et ignore les éléments invalides.
- `core/storage.service.ts` : seul accès à `localStorage`. Il charge une fois au démarrage, garde les données dans un signal et les réécrit à chaque changement. Chaque accès est protégé : en cas d'échec, le signal en mémoire suffit pour la session.
- `core/profile.service.ts` : profils, joueur actif, étoiles.

Si le document est illisible ou d'une version inconnue, son texte brut est copié sous une clé de secours, avant toute nouvelle écriture. La clé de secours ne garde que la dernière copie.

Un avatar inconnu ne rend pas un profil invalide : le premier avatar le remplace, car perdre des étoiles pour un dessin serait disproportionné. Les étoiles d'un jeu absent du registre sont conservées mais pas affichées.

### 3. Le joueur actif n'est pas sauvegardé
Il reste en mémoire. À chaque ouverture, l'app demande qui joue : sur un appareil partagé, reprendre le dernier joueur attribuerait souvent les étoiles au mauvais enfant.
**Conséquence acceptée :** si Safari recharge la page après une longue veille, l'enfant touche sa carte une fois de plus.

### 4. Identifiants des profils
Le plus grand identifiant numérique existant plus un, sous forme de texte. Cela évite `crypto.randomUUID`, indisponible en HTTP sur l'iPad.

### 5. Routes

| Adresse | Écran | Sans joueur actif |
|---|---|---|
| `/profiles` | Choix du joueur | affiché |
| `/profiles/new` | Création | affiché |
| `/` | Accueil | vers `/profiles` |
| `/games/:gameId` | Choix du mode | vers `/profiles` |
| `/games/:gameId/:modeId` | Choix du niveau | vers `/profiles` |
| `/play/:gameId/:modeId/:difficulty` | Jeu | vers `/profiles` |

Un garde `playerGuard` s'applique aux quatre dernières. Le garde actuel, étendu aux adresses `/games`, vérifie seulement les paramètres présents dans la route. Le mode et le niveau sont deux adresses et non un état interne : le retour du navigateur fonctionne sans code.

Pour un jeu à un seul mode, `/games/:gameId` redirige vers son niveau, en remplaçant l'adresse. La tuile n'a donc aucun cas particulier.

### 6. Écran de choix
Un dossier `shell/game-menu/` avec deux petits composants, mode et niveau. Les niveaux sont représentés par une, deux ou trois barres croissantes, chacun avec sa couleur : le nombre double la couleur, et des étoiles pour le niveau se confondraient avec les étoiles gagnées. Le rang de trois étoiles, déjà présent dans l'écran de fin, devient un composant partagé `shell/stars/`.

### 7. Avatars
Huit animaux dessinés en SVG dans `shell/avatar/` : chat, chien, lapin, ours, renard, panda, grenouille, hibou. Chacun est un assemblage de quelques formes colorées, avec un identifiant stable en anglais et un nom français dans `core/texts.ts`. Un composant `app-avatar` affiche un identifiant.

### 8. Création d'un profil
Un seul écran : le nom en haut, pour rester visible au-dessus du clavier de l'iPad, puis les avatars, puis un grand bouton de validation. L'écran peut défiler.

- Les avatars sont des boutons radio natifs : flèches et sélection sans code. Le premier avatar non utilisé est présélectionné.
- Le champ a une police d'au moins 16 px, sinon Safari zoome à la saisie. `maxlength` vaut 12 et la correction automatique est désactivée.
- Deux profils peuvent porter le même nom : l'avatar les distingue.
- `ArrowNavigation` ignore désormais les événements venant d'un champ de saisie.

### 9. Enregistrement des étoiles
`GameHost` appelle `ProfileService.recordStars(...)` au premier `onFinish`, avec le jeu, le mode et le niveau de l'adresse, et non ceux du résultat : un jeu mal écrit ne peut pas modifier un autre score. Le contrat des jeux ne change pas.

### 10. Coupure du son
`AudioService` lit la valeur initiale dans `StorageService` et l'y écrit à chaque changement. Elle est commune à l'appareil, car c'est souvent un parent qui coupe le son.

### 11. Tests
- **Vitest :** validation des données, refus d'écriture, profils, gardes et écrans. Un faux jeu à deux modes couvre le choix du mode, car le jeu factice n'en a qu'un.
- **Playwright :** les tests existants reçoivent un profil préparé dans `localStorage` et passent par le choix du joueur. Un nouveau parcours part d'un stockage vide : créer un profil, terminer une partie facile, recharger, retrouver ses étoiles.

## Risks / Trade-offs

- [Safari peut effacer les données après 7 jours d'utilisation sans visite du site] → Limite connue de la spec, à rappeler dans le README. L'installation sur l'écran d'accueil arrive à l'étape 6.
- [Les étoiles gagnées sur l'adresse locale ne suivront pas sur le site final, car le stockage dépend de l'adresse] → Le signaler dans le README. Les données de cette étape servent aux essais.
- [Deux onglets ouverts : le dernier qui écrit l'emporte] → Accepté pour un usage familial sur un seul écran.
- [Le clavier de l'iPad peut cacher le bouton de validation en paysage] → Écran défilant et validation par la touche du clavier ; à vérifier sur le véritable iPad.
- [Le jeu factice donne toujours 3 étoiles] → Le cas « résultat moins bon » est couvert par les tests unitaires.

## Migration Plan

Aucune donnée existante. Retour arrière : annuler le commit ; la clé laissée dans `localStorage` est ignorée par l'ancienne version.
