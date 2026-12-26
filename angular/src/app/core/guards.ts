import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { GAME_REGISTRY } from './game-registry';
import { DIFFICULTIES } from './game.model';
import { ProfileService } from './profile.service';

/** Asks who is playing when the app was opened directly on another screen. */
export const playerGuard: CanActivateFn = () =>
  inject(ProfileService).active() !== undefined || inject(Router).createUrlTree(['/profiles']);

/**
 * Sends unknown games, modes and difficulties back to the home screen.
 * Only checks the parameters that the route has.
 */
export const gameGuard: CanActivateFn = ({ paramMap }) => {
  const isValid = (name: string, known: readonly string[]) =>
    !paramMap.has(name) || known.includes(paramMap.get(name)!);

  const game = inject(GAME_REGISTRY).find(({ id }) => id === paramMap.get('gameId'));
  const isKnown =
    game !== undefined &&
    isValid(
      'modeId',
      game.modes.map(({ id }) => id),
    ) &&
    isValid('difficulty', DIFFICULTIES);

  return isKnown || inject(Router).createUrlTree(['/']);
};

/** Given to the router by the button that parents hold down. */
export const HELD_BY_PARENT = 'held-by-parent';

/** Only the held button opens the settings: not an address, a reload or the back button. */
export const settingsGuard: CanActivateFn = () => {
  const router = inject(Router);
  return (
    router.currentNavigation()?.extras.info === HELD_BY_PARENT ||
    router.createUrlTree(['/profiles'])
  );
};

/** Skips the choice of the mode when there is only one. */
export const singleModeGuard: CanActivateFn = ({ paramMap }) => {
  const game = inject(GAME_REGISTRY).find(({ id }) => id === paramMap.get('gameId'));
  return game?.modes.length === 1
    ? inject(Router).createUrlTree(['/games', game.id, game.modes[0].id])
    : true;
};
