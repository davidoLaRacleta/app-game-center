import { DIFFICULTIES, Difficulty } from '../../../core/game.model';
import { SPACED_NOTES } from './notes';
import { PairsGame, Random, shuffle } from './pairs-game';

/** Small reproducible generator (mulberry32). */
function seeded(seed: number): Random {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const noteIds = (game: PairsGame) => game.cards.map(({ note }) => note.id);
const states = (game: PairsGame) => game.cards.map(({ state }) => state);

/** Indexes of the cards, pair by pair. */
function pairsOf(game: PairsGame): [number, number][] {
  const ids = noteIds(game);
  return [...new Set(ids)].map((id) => [ids.indexOf(id), ids.lastIndexOf(id)]);
}

describe('PairsGame', () => {
  describe('deal', () => {
    it.each<[Difficulty, number]>([
      ['easy', 6],
      ['medium', 12],
      ['hard', 12],
    ])('deals pairs of hidden cards in %s', (difficulty, count) => {
      for (let seed = 0; seed < 50; seed++) {
        const game = new PairsGame(difficulty, seeded(seed));
        const ids = noteIds(game);
        expect(ids).toHaveLength(count);
        for (const id of new Set(ids)) {
          expect(ids.filter((other) => other === id)).toHaveLength(2);
        }
        expect(new Set(states(game))).toEqual(new Set(['hidden']));
      }
    });

    it.each<Difficulty>(['easy', 'hard'])('only uses well spaced notes in %s', (difficulty) => {
      const allowed = SPACED_NOTES.map(({ id }) => id);
      for (let seed = 0; seed < 50; seed++) {
        const ids = noteIds(new PairsGame(difficulty, seeded(seed)));
        expect(ids.filter((id) => !allowed.includes(id))).toEqual([]);
      }
    });

    it('can be reproduced, and changes with the random generator', () => {
      const deal = (seed: number) => noteIds(new PairsGame('medium', seeded(seed)));
      expect(deal(1)).toEqual(deal(1));
      expect(deal(1)).not.toEqual(deal(2));
    });

    it('shuffles without losing anything, at every place', () => {
      const places = new Set<number>();
      for (let seed = 0; seed < 50; seed++) {
        const result = shuffle([1, 2, 3, 4], seeded(seed));
        expect([...result].sort()).toEqual([1, 2, 3, 4]);
        places.add(result.indexOf(1));
      }
      expect(places.size).toBe(4);
    });
  });

  describe('flip', () => {
    let game: PairsGame;
    let first: [number, number];
    let second: [number, number];

    beforeEach(() => {
      game = new PairsGame('easy', seeded(1));
      [first, second] = pairsOf(game);
    });

    it('replays the only shown card without counting a try', () => {
      expect(game.flip(first[0])).toBe('first');
      expect(game.flip(first[0])).toBe('replayed');
      expect(game.cards[first[0]].state).toBe('shown');
      expect(game.tries).toBe(0);
    });

    it('keeps a pair and lets the player go on at once', () => {
      game.flip(first[0]);
      expect(game.flip(first[1])).toBe('match');
      expect(first.map((index) => game.cards[index].state)).toEqual(['found', 'found']);
      expect(game.tries).toBe(1);
      expect(game.flip(first[0])).toBe('ignored');
      expect(game.flip(second[0])).toBe('first');
    });

    it('blocks every card after a miss, until the cards are hidden', () => {
      game.flip(first[0]);
      expect(game.flip(second[0])).toBe('miss');
      const before = states(game);
      game.cards.forEach((_, index) => expect(game.flip(index)).toBe('ignored'));
      expect(states(game)).toEqual(before);
      expect(game.tries).toBe(1);

      game.hideMissed();
      expect(new Set(states(game))).toEqual(new Set(['hidden']));
      expect(game.flip(first[0])).toBe('first');
    });

    it('does not hide a first card or a pair', () => {
      game.flip(first[0]);
      game.flip(first[1]);
      game.flip(second[0]);
      const before = states(game);
      game.hideMissed();
      expect(states(game)).toEqual(before);
    });

    it('ignores a card that does not exist', () => {
      expect(game.flip(-1)).toBe('ignored');
      expect(game.flip(6)).toBe('ignored');
    });
  });

  it.each(DIFFICULTIES)('is won with the last pair in %s', (difficulty) => {
    const game = new PairsGame(difficulty, seeded(3));
    const pairs = pairsOf(game);
    const results = pairs.map(([a, b]) => {
      game.flip(a);
      return game.flip(b);
    });
    expect(results.at(-1)).toBe('won');
    expect(results.slice(0, -1).every((result) => result === 'match')).toBe(true);
    expect(game.tries).toBe(pairs.length);
  });
});
