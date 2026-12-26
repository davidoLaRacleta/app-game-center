import type { Difficulty, GameResult } from '../../../core/game.model';

/**
 * Highest number of tries for 3 and 2 stars. A perfect memory needs about 5 tries
 * in easy and 10 in the other levels: a child has some margin.
 */
export const STAR_THRESHOLDS: Record<Difficulty, { three: number; two: number }> = {
  easy: { three: 6, two: 9 },
  medium: { three: 12, two: 18 },
  // More, because only the sound helps.
  hard: { three: 16, two: 24 },
};

export function starsFor(difficulty: Difficulty, tries: number): GameResult['stars'] {
  const { three, two } = STAR_THRESHOLDS[difficulty];
  if (tries <= three) {
    return 3;
  }
  return tries <= two ? 2 : 1;
}
