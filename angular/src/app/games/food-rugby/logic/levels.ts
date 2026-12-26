import type { Difficulty } from '../../../core/game.model';

/** Positions across the field go from 0 (left) to 1 (right). Times are in milliseconds. */
export interface Level {
  /** Time from the moment a defender is seen to the moment it is reached. */
  readonly visibleMs: number;
  /** Groups of defenders before the try line, and time between two of them. */
  readonly waves: number;
  readonly intervalMs: number;
  /** One wave out of this number is a big defender, 0 for never. A friend then runs along. */
  readonly bigEvery: number;
  readonly lanes: {
    /** Lanes that are blocked by a wave, at least and at most. */
    readonly blocked: readonly [number, number];
    /** Chance that a defender changes lane. Needs two blocked lanes. */
    readonly switching: number;
  };
  readonly free: {
    readonly defenders: number;
    /** Distance kept free on each side of the way through. */
    readonly gap: number;
    /** How fast defenders move towards the ball, in field widths per second. */
    readonly drift: number;
  };
}

export const LEVELS: Record<Difficulty, Level> = {
  easy: {
    visibleMs: 3000,
    waves: 7,
    intervalMs: 2500,
    bigEvery: 0,
    lanes: { blocked: [1, 2], switching: 0 },
    free: { defenders: 2, gap: 0.24, drift: 0 },
  },
  medium: {
    visibleMs: 2600,
    waves: 10,
    intervalMs: 1950,
    bigEvery: 4,
    lanes: { blocked: [2, 2], switching: 0 },
    free: { defenders: 3, gap: 0.23, drift: 0.03 },
  },
  hard: {
    visibleMs: 2200,
    waves: 13,
    intervalMs: 1500,
    bigEvery: 4,
    lanes: { blocked: [2, 2], switching: 0.6 },
    free: { defenders: 4, gap: 0.22, drift: 0.04 },
  },
};
