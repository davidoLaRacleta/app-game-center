import type { Difficulty } from '../../../core/game.model';
import { starsFor } from './star-thresholds';

it.each<[Difficulty, number, number]>([
  ['easy', 6, 9],
  ['medium', 12, 18],
  ['hard', 16, 24],
])('gives 3, 2, then always 1 star in %s', (difficulty, three, two) => {
  const tries = [three, three + 1, two, two + 1, 1000];
  expect(tries.map((count) => starsFor(difficulty, count))).toEqual([3, 2, 2, 1, 1]);
});
