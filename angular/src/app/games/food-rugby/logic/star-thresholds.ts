import type { Difficulty, GameResult } from '../../../core/game.model';

/** Highest number of tackles for 3 and 2 stars, in both modes. Finishing gives at least 1. */
export const STAR_THRESHOLDS: Record<Difficulty, { three: number; two: number }> = {
  easy: { three: 3, two: 8 },
  medium: { three: 4, two: 10 },
  hard: { three: 5, two: 12 },
};

export function starsFor(difficulty: Difficulty, tackles: number): GameResult['stars'] {
  const { three, two } = STAR_THRESHOLDS[difficulty];
  if (tackles <= three) {
    return 3;
  }
  return tackles <= two ? 2 : 1;
}
