import type { Difficulty } from '../../../core/game.model';
import { starsFor } from './star-thresholds';

it.each<['pairs' | 'melody', Difficulty, number, number]>([
  ['pairs', 'easy', 6, 9],
  ['pairs', 'medium', 12, 18],
  ['pairs', 'hard', 16, 24],
  ['melody', 'easy', 1, 3],
  ['melody', 'medium', 2, 4],
  ['melody', 'hard', 3, 6],
])('%s gives 3, 2, then always 1 star in %s', (mode, difficulty, three, two) => {
  const counts = [0, three, three + 1, two, two + 1, 1000];
  expect(counts.map((count) => starsFor(mode, difficulty, count))).toEqual([3, 3, 2, 2, 1, 1]);
});
