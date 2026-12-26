import { DIFFICULTIES, Difficulty } from '../../../core/game.model';
import { seeded } from '../../shared/random.testing';
import { RugbyMode, RunEvent, RunGame, TRIES_TO_WIN } from './run-game';

const MODES: RugbyMode[] = ['lanes', 'free'];
const ALL = MODES.flatMap((mode) =>
  DIFFICULTIES.map((difficulty): [RugbyMode, Difficulty] => [mode, difficulty]),
);
const ballX = (game: RunGame) => game.positions[game.carrier];

/** Advances until something is true. */
function runUntil(game: RunGame, isDone: () => boolean, stepMs = 10): RunEvent[] {
  const events: RunEvent[] = [];
  for (let ms = 0; !isDone(); ms += stepMs) {
    if (ms > 600_000) {
      throw new Error('This never happens');
    }
    events.push(...game.update(stepMs));
  }
  return events;
}

/** Where the next defenders leave the most room, seen from the current position. */
function bestPlace(game: RunGame, previous = ballX(game)): number {
  const next = game.defenders.filter(({ eta, isBig }) => eta > -80 && !isBig);
  if (next.length === 0) {
    return previous;
  }
  const first = Math.min(...next.map(({ eta }) => eta));
  const wave = next.filter(({ eta }) => eta === first);
  const room = (x: number) => Math.min(...wave.map((defender) => Math.abs(defender.x - x)));
  const places =
    game.mode === 'lanes'
      ? [1 / 6, 1 / 2, 5 / 6]
      : Array.from({ length: 43 }, (_, i) => 0.08 + i * 0.02);
  // Like a player, does not hesitate between two ways: keeps the first one while it is open.
  const isStoppable = game.mode === 'free' || places.some((x) => Math.abs(x - previous) < 0.01);
  if (isStoppable && room(previous) > (first < 900 ? 0.125 : 0.14)) {
    return previous;
  }
  // Enough room is enough: prefers the shortest move.
  const wanted = Math.min(0.16, Math.max(...places.map(room)));
  return places
    .filter((x) => room(x) >= wanted - 1e-9)
    .sort((a, b) => Math.abs(a - ballX(game)) - Math.abs(b - ballX(game)))[0];
}

describe('RunGame', () => {
  describe('fairness', () => {
    it.each(ALL)('a player who reacts in 250 ms is never tackled: %s, %s', (mode, difficulty) => {
      for (let seed = 0; seed < 100; seed++) {
        const game = new RunGame(mode, difficulty, seeded(seed));
        const decisions: (() => void)[] = [];
        let place = 0.5;
        let runner = 0;
        while (game.phase !== 'won') {
          const { carrier, mustPass } = game;
          place = bestPlace(game, carrier === runner ? place : undefined);
          runner = carrier;
          const goal = place;
          decisions.push(() => {
            if (mustPass && game.carrier === carrier) {
              game.pass();
            } else if (!mustPass) {
              game.steer(goal);
            }
          });
          game.update(50);
          if (decisions.length > 5) {
            decisions.shift()!();
          }
        }
        expect([seed, game.tackles]).toEqual([seed, 0]);
      }
    });

    it.each(ALL)('a player who does nothing is tackled, and still finishes: %s, %s', (...level) => {
      const game = new RunGame(...level, seeded(1));
      runUntil(game, () => game.phase === 'won');
      expect(game.tackles).toBeGreaterThan(5);
      expect(game.tries).toBe(TRIES_TO_WIN);
    });

    it('lasts about two minutes without a tackle', () => {
      for (const [mode, difficulty] of ALL) {
        const game = new RunGame(mode, difficulty, seeded(1));
        let ms = 0;
        for (; game.phase !== 'won'; ms += 10) {
          game.steer(bestPlace(game));
          if (game.mustPass) {
            game.pass();
          }
          game.update(10);
        }
        expect(ms / 1000).toBeGreaterThan(90);
        expect(ms / 1000).toBeLessThan(160);
      }
    });
  });

  it('gives the same play whatever the frame rate', () => {
    const play = (frameMs: number) => {
      const game = new RunGame('free', 'hard', seeded(4));
      for (let ms = 0; ms < 60_000; ms += frameMs) {
        game.update(frameMs);
      }
      return [game.tackles, game.tries, game.positions, game.defenders];
    };
    expect(play(100)).toEqual(play(10));
  });

  describe('steering', () => {
    it('goes to the touched lane and stays there', () => {
      const game = new RunGame('lanes', 'easy', seeded(1));
      game.steer(0.9);
      game.update(400);
      expect(ballX(game)).toBeCloseTo(5 / 6);
      game.update(500);
      expect(ballX(game)).toBeCloseTo(5 / 6);
      game.steerBy(-1);
      game.update(400);
      expect(ballX(game)).toBeCloseTo(1 / 2);
    });

    it('stays inside the field in both modes', () => {
      for (const mode of MODES) {
        const game = new RunGame(mode, 'easy', seeded(1));
        for (const [x, limit] of [
          [-3, 0],
          [4, 1],
        ]) {
          game.steer(x);
          game.update(700);
          expect(Math.abs(ballX(game) - limit)).toBeLessThan(0.2);
          expect(Math.abs(ballX(game) - limit)).toBeGreaterThan(0.07);
          game.steerBy(limit === 0 ? -1 : 1);
          game.update(300);
          expect(Math.abs(ballX(game) - limit)).toBeGreaterThan(0.07);
        }
      }
    });

    it('follows any position in the free mode', () => {
      const game = new RunGame('free', 'easy', seeded(1));
      game.steer(0.37);
      game.update(400);
      expect(ballX(game)).toBeCloseTo(0.37);
    });
  });

  describe('tackle', () => {
    it.each(MODES)('stops the field, then goes on further without a close defender: %s', (mode) => {
      const game = new RunGame(mode, 'medium', seeded(1));
      runUntil(game, () => game.phase === 'tackled');
      const { traveledMs, tryEta, tries } = game;
      expect(game.tackles).toBe(1);
      const before = ballX(game);
      game.steer(before < 0.5 ? 0.9 : 0.1);
      game.update(1000);
      expect([game.traveledMs, game.tryEta, ballX(game)]).toEqual([traveledMs, tryEta, before]);

      runUntil(game, () => game.phase === 'running');
      expect(game.tries).toBe(tries);
      expect(game.defenders.every(({ eta }) => eta > 600)).toBe(true);
      game.update(700);
      expect(game.tackles).toBe(1);
    });
  });

  describe('pass', () => {
    it.each(MODES)('gives the ball and the lead to the friend: %s', (mode) => {
      const game = new RunGame(mode, 'medium', seeded(1));
      const [first, second] = game.positions;
      expect(Math.abs(first - second)).toBeGreaterThan(0.3);
      expect(game.pass()).toBe(true);
      expect(game.carrier).toBe(1);
      expect(ballX(game)).toBe(second);
      game.steer(0.5);
      game.update(400);
      expect(ballX(game)).toBeCloseTo(0.5);
      expect(Math.abs(game.positions[0] - 0.5)).toBeGreaterThan(0.3);
    });

    it.each(MODES)('a friend never shares the place of the runner: %s', (mode) => {
      const game = new RunGame(mode, 'hard', seeded(1));
      for (const x of [0.1, 0.5, 0.9, 0.1, 0.9]) {
        game.steer(x);
        game.update(500);
        expect(Math.abs(game.positions[0] - game.positions[1])).toBeGreaterThan(0.3);
      }
    });

    it.each(MODES)('is the way to avoid a big defender: %s', (mode) => {
      const meetBig = (isPassing: boolean) => {
        const game = new RunGame(mode, 'medium', seeded(1));
        runUntil(game, () => {
          game.steer(bestPlace(game));
          return game.mustPass;
        });
        game.update(500);
        if (isPassing) {
          game.pass();
          expect(game.mustPass).toBe(false);
        }
        const big = game.defenders.find(({ isBig }) => isBig)!;
        // Nothing else is close enough to tackle meanwhile.
        runUntil(game, () => big.eta < -80 || game.phase === 'tackled');
        return game.tackles;
      };
      expect(meetBig(false)).toBe(1);
      expect(meetBig(true)).toBe(0);
    });

    it.each(MODES)('does not exist in easy: %s', (mode) => {
      const game = new RunGame(mode, 'easy', seeded(1));
      expect(game.positions).toHaveLength(1);
      expect(game.pass()).toBe(false);
      runUntil(game, () => {
        expect(game.defenders.some(({ isBig }) => isBig)).toBe(false);
        return game.phase === 'won';
      });
    });
  });

  it('tells how far the pauses and the previous line are, for the display', () => {
    const game = new RunGame('lanes', 'easy', seeded(1));
    runUntil(game, () => game.phase === 'tackled');
    expect(game.phaseProgress).toBeCloseTo(0);
    game.update(900);
    expect(game.phaseProgress).toBeCloseTo(0.5);
    runUntil(game, () => game.phase === 'try');
    const { traveledMs } = game;
    runUntil(game, () => game.phase === 'running');
    game.update(300);
    expect(game.sinceLineMs).toBe(game.traveledMs - traveledMs);
  });

  it('ends after five tries, and only once', () => {
    const game = new RunGame('lanes', 'easy', seeded(2));
    const events = runUntil(game, () => game.phase === 'won');
    expect(events.filter((event) => event === 'try')).toHaveLength(5);
    expect(events.filter((event) => event === 'tackled')).toHaveLength(game.tackles);
    expect(events.at(-1)).toBe('won');
    expect(game.update(10_000)).toEqual([]);
    expect(game.tries).toBe(5);
  });

  it('makes some defenders change lane in hard only', () => {
    const changes = (difficulty: Difficulty) => {
      const game = new RunGame('lanes', difficulty, seeded(1));
      const starts = new Map<number, number>();
      let count = 0;
      runUntil(game, () => {
        for (const { id, x, isBig } of game.defenders) {
          if (!isBig && Math.abs(x - (starts.get(id) ?? x)) > 0.3) {
            starts.set(id, x);
            count++;
          } else if (!starts.has(id)) {
            starts.set(id, x);
          }
        }
        return game.phase === 'won';
      });
      return count;
    };
    expect(changes('medium')).toBe(0);
    expect(changes('hard')).toBeGreaterThan(3);
  });
});
