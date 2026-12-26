import type { Difficulty } from '../../../core/game.model';
import { NOTES, Note, SPACED_NOTES } from './notes';

/** Returns a number from 0 (included) to 1 (excluded), like Math.random. */
export type Random = () => number;

export interface Card {
  readonly note: Note;
  readonly state: 'hidden' | 'shown' | 'found';
}

/**
 * What a flip did:
 * - ignored: nothing, the card cannot be used now;
 * - replayed: it was the only shown card, its note is heard again;
 * - first: first card of a try;
 * - match, miss: second card of a try;
 * - won: match that finishes the game.
 */
export type FlipResult = 'ignored' | 'replayed' | 'first' | 'match' | 'miss' | 'won';

const DEALS: Record<Difficulty, { pairs: number; notes: readonly Note[] }> = {
  easy: { pairs: 3, notes: SPACED_NOTES },
  medium: { pairs: 6, notes: NOTES },
  hard: { pairs: 6, notes: SPACED_NOTES },
};

/** Rules of the pairs mode, without display nor timer. */
export class PairsGame {
  private deck: Card[];
  private triesCount = 0;

  constructor(difficulty: Difficulty, random: Random) {
    const { pairs, notes } = DEALS[difficulty];
    const chosen = shuffle(notes, random).slice(0, pairs);
    this.deck = shuffle([...chosen, ...chosen], random).map((note) => ({ note, state: 'hidden' }));
  }

  get cards(): readonly Card[] {
    return this.deck;
  }

  /** Number of times that two cards were flipped. */
  get tries(): number {
    return this.triesCount;
  }

  flip(index: number): FlipResult {
    const card = this.deck[index];
    const shown = this.shownIndexes();
    // Two shown cards are a miss that is still displayed.
    if (!card || card.state === 'found' || shown.length === 2) {
      return 'ignored';
    }
    if (card.state === 'shown') {
      return 'replayed';
    }

    this.setState([index], 'shown');
    if (shown.length === 0) {
      return 'first';
    }

    this.triesCount++;
    if (this.deck[shown[0]].note.id !== card.note.id) {
      return 'miss';
    }
    this.setState([shown[0], index], 'found');
    return this.deck.every(({ state }) => state === 'found') ? 'won' : 'match';
  }

  /** Hides the two cards of a miss. The other cards can be used again. */
  hideMissed(): void {
    const shown = this.shownIndexes();
    if (shown.length === 2) {
      this.setState(shown, 'hidden');
    }
  }

  private shownIndexes(): number[] {
    return this.deck.flatMap(({ state }, index) => (state === 'shown' ? [index] : []));
  }

  private setState(indexes: readonly number[], state: Card['state']): void {
    this.deck = this.deck.map((card, index) =>
      indexes.includes(index) ? { ...card, state } : card,
    );
  }
}

/** Fisher-Yates shuffle, on a copy. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
