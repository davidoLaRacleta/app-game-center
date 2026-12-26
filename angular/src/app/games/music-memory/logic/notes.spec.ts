import { NOTES, SPACED_NOTES } from './notes';

describe('notes', () => {
  it('is the C major scale', () => {
    const semitones = NOTES.map(({ frequency }) =>
      Number((12 * Math.log2(frequency / NOTES[0].frequency)).toFixed(1)),
    );
    expect(semitones).toEqual([0, 2, 4, 5, 7, 9, 11, 12]);
    expect(NOTES.map(({ name }) => name)).toEqual([
      'do',
      'ré',
      'mi',
      'fa',
      'sol',
      'la',
      'si',
      'do',
    ]);
  });

  it('gives each note its own id, color and symbol', () => {
    for (const key of ['id', 'color', 'symbol'] as const) {
      expect(new Set(NOTES.map((note) => note[key])).size, key).toBe(NOTES.length);
    }
  });

  it('has a selection of notes at least a tone apart', () => {
    expect(SPACED_NOTES).toHaveLength(6);
    for (let i = 1; i < SPACED_NOTES.length; i++) {
      const ratio = SPACED_NOTES[i].frequency / SPACED_NOTES[i - 1].frequency;
      expect(12 * Math.log2(ratio)).toBeGreaterThan(1.9);
    }
  });
});
