import type { GameContext, GameDefinition, GameInstance } from './core/game.model';

/** Game without Phaser that records what the shell does with it. */
export function createFakeGame(id = 'fake') {
  const plays: { context: GameContext; instance: GameInstance }[] = [];
  const createGame = (context: GameContext): GameInstance => {
    const instance = { pause: vi.fn(), resume: vi.fn(), destroy: vi.fn() };
    plays.push({ context, instance });
    return instance;
  };
  const load = vi.fn<GameDefinition['load']>(async () => createGame);
  const definition: GameDefinition = {
    id,
    title: `Titre ${id}`,
    icon: 'M0 0h24v24z',
    color: '#123456',
    modes: [
      { id: 'first', title: 'Premier', icon: 'M0 0h24v24z' },
      { id: 'second', title: 'Second', icon: 'M0 0h24v24z' },
    ],
    load,
  };
  return { definition, load, createGame, plays };
}

/** Presses a key where the focus is, as a keyboard does. */
export function pressKey(key: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
  (document.activeElement ?? document.body).dispatchEvent(event);
  return event;
}
