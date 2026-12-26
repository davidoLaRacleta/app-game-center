import type { GameDefinition } from '../../core/game.model';

export const foodRugbyGame: GameDefinition = {
  id: 'food-rugby',
  title: 'Rugby rigolo',
  // A rugby ball with its lace.
  icon: 'M20.5 3.5C12 2 2 8 3.5 20.5 12 22 22 16 20.5 3.5zM9 14l5-5 1 1-5 5z',
  color: '#15803d',
  modes: [
    {
      id: 'lanes',
      title: 'Les couloirs',
      icon: 'M3 3h3v18H3zM10.5 3h3v18h-3zM18 3h3v18h-3z',
    },
    {
      id: 'free',
      title: 'Course libre',
      // An arrow that winds.
      icon: 'M4 21c0-9 11-7 11-13h-4l5.5-6L22 8h-4c0 10-11 8-11 13z',
    },
  ],
  // Imported on demand: Phaser must stay out of the home screen.
  load: async () => (await import('./create-food-rugby-game')).createFoodRugbyGame,
};
