import type { Difficulty } from '../../../core/game.model';
import { NOTES, Note, SPACED_NOTES } from './notes';
import type { Random } from '../../shared/random';

/**
 * What a press did:
 * - ignored: nothing, the sequence is being played;
 * - correct: expected note, others are still to come;
 * - wrong: the same sequence must be heard again;
 * - complete: end of the sequence, which gets one more note;
 * - won: end of the longest sequence.
 */
export type PressResult = 'ignored' | 'correct' | 'wrong' | 'complete' | 'won';

/** Notes of a chord: far from each other, and any order sounds good. */
const CHORD: readonly Note[] = NOTES.filter(({ id }) => ['c4', 'e4', 'g4', 'c5'].includes(id));

const LEVELS: Record<Difficulty, { keys: readonly Note[]; first: number; last: number }> = {
  easy: { keys: CHORD, first: 2, last: 5 },
  medium: { keys: SPACED_NOTES, first: 3, last: 7 },
  hard: { keys: NOTES, first: 3, last: 9 },
};

/** Rules of the melody mode, without display nor timer. */
export class MelodyGame {
  /** From low to high. */
  readonly keys: readonly Note[];
  private readonly lastLength: number;
  private notes: number[] = [];
  /** Number of notes already reproduced, or null while the sequence is being played. */
  private answered: number | null = null;
  private errorsCount = 0;
  private slow = false;

  constructor(
    difficulty: Difficulty,
    private readonly random: Random,
  ) {
    const { keys, first, last } = LEVELS[difficulty];
    this.keys = keys;
    this.lastLength = last;
    for (let i = 0; i < first; i++) {
      this.addNote();
    }
  }

  /** Indexes of the keys to press, in order. */
  get sequence(): readonly number[] {
    return this.notes;
  }

  get errors(): number {
    return this.errorsCount;
  }

  get isAnswering(): boolean {
    return this.answered !== null;
  }

  /** After an error, until the sequence is reproduced. */
  get isSlow(): boolean {
    return this.slow;
  }

  /** To call when the whole sequence has been heard. */
  startAnswer(): void {
    this.answered = 0;
  }

  /** Goes back to listening. Returns false if the sequence is already being played. */
  listenAgain(): boolean {
    const wasAnswering = this.isAnswering;
    this.answered = null;
    return wasAnswering;
  }

  press(index: number): PressResult {
    if (this.answered === null || !this.keys[index]) {
      return 'ignored';
    }
    if (index !== this.notes[this.answered]) {
      this.answered = null;
      this.errorsCount++;
      this.slow = true;
      return 'wrong';
    }

    this.answered++;
    if (this.answered < this.notes.length) {
      return 'correct';
    }
    this.answered = null;
    if (this.notes.length === this.lastLength) {
      return 'won';
    }
    this.slow = false;
    this.addNote();
    return 'complete';
  }

  /** Never the same note twice in a row: a child could hear a single long one. */
  private addNote(): void {
    const candidates = this.keys.map((_, index) => index).filter((i) => i !== this.notes.at(-1));
    this.notes = [...this.notes, candidates[Math.floor(this.random() * candidates.length)]];
  }
}
