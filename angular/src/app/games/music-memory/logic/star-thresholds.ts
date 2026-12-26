import type { Difficulty, GameResult } from '../../../core/game.model';

type Thresholds = Record<Difficulty, { three: number; two: number }>;

/** Highest count for 3 and 2 stars. Finishing always gives at least 1. */
export const STAR_THRESHOLDS = {
  /**
   * Number of tries. A perfect memory needs about 5 in easy and 10 in the other levels:
   * a child has some margin. Hard allows more, because only the sound helps.
   */
  pairs: {
    easy: { three: 6, two: 9 },
    medium: { three: 12, two: 18 },
    hard: { three: 16, two: 24 },
  },
  /** Number of errors. Hearing the melody again is free. */
  melody: {
    easy: { three: 1, two: 3 },
    medium: { three: 2, two: 4 },
    hard: { three: 3, two: 6 },
  },
} as const satisfies Record<string, Thresholds>;

export function starsFor(
  mode: keyof typeof STAR_THRESHOLDS,
  difficulty: Difficulty,
  count: number,
): GameResult['stars'] {
  const { three, two } = STAR_THRESHOLDS[mode][difficulty];
  if (count <= three) {
    return 3;
  }
  return count <= two ? 2 : 1;
}
