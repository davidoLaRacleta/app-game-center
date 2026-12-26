import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { GAME_REGISTRY } from './game-registry';
import { DIFFICULTIES } from './game.model';

/** Sends unknown games, modes and difficulties back to the home screen. */
export const playGuard: CanActivateFn = (route) => {
  const params = route.paramMap;
  const game = inject(GAME_REGISTRY).find(({ id }) => id === params.get('gameId'));
  const isKnown =
    game?.modes.some(({ id }) => id === params.get('modeId')) &&
    DIFFICULTIES.some((difficulty) => difficulty === params.get('difficulty'));

  return isKnown || inject(Router).createUrlTree(['/']);
};
