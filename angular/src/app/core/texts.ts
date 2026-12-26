/** Every French text of the shell. A game keeps its own title in its definition. */
export const TEXTS = {
  homeTitle: 'À quoi on joue ?',
  backHome: 'Accueil',
  mute: 'Couper le son',
  unmute: 'Remettre le son',
  loading: 'Chargement…',
  loadError: 'Le jeu ne répond pas',
  retry: 'Réessayer',
  replay: 'Rejouer',
  finished: 'Bravo !',
  stars: (count: number) => (count === 1 ? '1 étoile sur 3' : `${count} étoiles sur 3`),
} as const;
