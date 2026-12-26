/** Returns a number from 0 (included) to 1 (excluded), like Math.random. */
export type Random = () => number;

/** Fisher-Yates shuffle, on a copy. */
export function shuffle<T>(items: readonly T[], random: Random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
