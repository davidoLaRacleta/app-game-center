import type { Difficulty } from '../../../core/game.model';
import { starsFor } from './star-thresholds';

it.each<[Difficulty, number, number]>([
  ['easy', 3, 8],
  ['medium', 4, 10],
  ['hard', 5, 12],
])('gives 3, 2, then always 1 star in %s', (difficulty, three, two) => {
  const counts = [0, three, three + 1, two, two + 1, 1000];
  expect(counts.map((count) => starsFor(difficulty, count))).toEqual([3, 3, 2, 2, 1, 1]);
});
