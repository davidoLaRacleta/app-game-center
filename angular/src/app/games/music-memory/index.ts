import type { GameDefinition } from '../../core/game.model';

export const musicMemoryGame: GameDefinition = {
  id: 'music-memory',
  title: 'Memory musical',
  icon: 'M12 3v10.55A4 4 0 1 0 14 17V7h4V3z',
  color: '#6d28d9',
  modes: [
    {
      id: 'pairs',
      title: 'Les paires',
      icon: 'M4 6h9v14H4zM15 4h5v14h-5z',
    },
  ],
  // Imported on demand: Phaser must stay out of the home screen.
  load: async () => (await import('./create-music-memory-game')).createMusicMemoryGame,
};
