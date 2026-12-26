import type { GameDefinition } from '../../core/game.model';

/** Temporary game that checks the foundation. Removed once the musical memory is playable. */
export const demoGame: GameDefinition = {
  id: 'demo',
  title: 'Démo',
  icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8z',
  color: '#c2410c',
  modes: [{ id: 'tap', title: 'Toucher', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z' }],
  // Imported on demand: Phaser must stay out of the home screen.
  load: async () => (await import('./create-demo-game')).createDemoGame,
};
