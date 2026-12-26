import { DIFFICULTIES, Difficulty } from '../../../core/game.model';
import { MelodyGame, PressResult } from './melody-game';
import { seeded } from '../../shared/random.testing';

/** Reproduces the whole sequence and returns the last result. */
function reproduce(game: MelodyGame): PressResult {
  game.startAnswer();
  return game.sequence.map((index) => game.press(index)).at(-1)!;
}

const wrongKey = (game: MelodyGame, position = 0) =>
  (game.sequence[position] + 1) % game.keys.length;

describe('MelodyGame', () => {
  it.each<[Difficulty, string, number, number]>([
    ['easy', 'do mi sol do', 2, 5],
    ['medium', 'do ré mi sol la do', 3, 7],
    ['hard', 'do ré mi fa sol la si do', 3, 9],
  ])('goes from the first to the last length in %s', (difficulty, names, first, last) => {
    const game = new MelodyGame(difficulty, seeded(1));
    expect(game.keys.map(({ name }) => name).join(' ')).toBe(names);

    for (let length = first; length < last; length++) {
      expect(game.sequence).toHaveLength(length);
      const before = [...game.sequence];
      expect(reproduce(game)).toBe('complete');
      expect(game.sequence.slice(0, length)).toEqual(before);
    }
    expect(game.sequence).toHaveLength(last);
    expect(reproduce(game)).toBe('won');
    expect(game.sequence).toHaveLength(last);
    expect(game.errors).toBe(0);
  });

  it.each(DIFFICULTIES)('uses every key but never the same twice in a row in %s', (difficulty) => {
    const used = new Set<number>();
    for (let seed = 0; seed < 50; seed++) {
      const game = new MelodyGame(difficulty, seeded(seed));
      while (reproduce(game) !== 'won');
      game.sequence.forEach((index, i) => {
        expect(game.keys[index]).toBeDefined();
        expect(index).not.toBe(game.sequence[i - 1]);
        used.add(index);
      });
    }
    expect(used.size).toBe(new MelodyGame(difficulty, seeded(0)).keys.length);
  });

  it('can be reproduced, and changes with the random generator', () => {
    const start = (seed: number) => new MelodyGame('hard', seeded(seed)).sequence;
    expect(start(1)).toEqual(start(1));
    expect(start(1)).not.toEqual(start(2));
  });

  describe('answer', () => {
    let game: MelodyGame;
    beforeEach(() => (game = new MelodyGame('medium', seeded(1))));

    it('ignores the keys while the sequence is played', () => {
      expect(game.isAnswering).toBe(false);
      game.keys.forEach((_, index) => expect(game.press(index)).toBe('ignored'));
      expect(game.errors).toBe(0);
    });

    it('ignores a key that does not exist', () => {
      game.startAnswer();
      expect(game.press(-1)).toBe('ignored');
      expect(game.press(6)).toBe('ignored');
      expect(game.isAnswering).toBe(true);
    });

    it('starts the same sequence again after an error, in the middle too', () => {
      const before = [...game.sequence];
      game.startAnswer();
      expect(game.press(before[0])).toBe('correct');
      expect(game.press(wrongKey(game, 1))).toBe('wrong');
      expect(game.isAnswering).toBe(false);
      expect(game.sequence).toEqual(before);
      expect(game.errors).toBe(1);
      expect(reproduce(game)).toBe('complete');
    });

    it('is slow from an error to the next success', () => {
      expect(game.isSlow).toBe(false);
      game.startAnswer();
      game.press(wrongKey(game));
      expect(game.isSlow).toBe(true);
      game.startAnswer();
      game.listenAgain();
      expect(game.isSlow).toBe(true);
      reproduce(game);
      expect(game.isSlow).toBe(false);
    });

    it('can be heard again from the start, without counting an error', () => {
      const before = [...game.sequence];
      game.startAnswer();
      game.press(before[0]);
      expect(game.listenAgain()).toBe(true);
      expect(game.press(before[1])).toBe('ignored');
      expect(game.sequence).toEqual(before);
      expect(game.errors).toBe(0);
      expect(game.isSlow).toBe(false);
      expect(reproduce(game)).toBe('complete');
    });

    it('refuses to listen again while listening', () => {
      expect(game.listenAgain()).toBe(false);
    });
  });
});
