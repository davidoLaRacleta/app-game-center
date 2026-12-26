import { InjectionToken } from '@angular/core';
import { foodRugbyGame } from '../games/food-rugby';
import { musicMemoryGame } from '../games/music-memory';
import type { GameDefinition } from './game.model';

/** Every available game, in the order of the home screen. */
export const GAMES: readonly GameDefinition[] = [musicMemoryGame, foodRugbyGame];

/** Lets tests replace the list of games. */
export const GAME_REGISTRY = new InjectionToken<readonly GameDefinition[]>('GAME_REGISTRY', {
  providedIn: 'root',
  factory: () => GAMES,
});
