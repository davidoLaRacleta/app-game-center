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
      // Two identical cards.
      icon: 'M2.5 5.5h8.5v13H2.5zM13 5.5h8.5v13H13z',
    },
    {
      id: 'melody',
      title: 'La mélodie',
      // Three piano keys.
      icon: 'M2 5h5v8h1v6H2zM10 5h4v8h1v6H9v-6h1zM17 5h5v14h-6v-6h1z',
    },
  ],
  // Imported on demand: Phaser must stay out of the home screen.
  load: async () => (await import('./create-music-memory-game')).createMusicMemoryGame,
};
