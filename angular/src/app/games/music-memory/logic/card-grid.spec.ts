import { MARGIN, TOP_BAND, layOutCards } from './card-grid';

const SCREENS = {
  'iPad 10.2 landscape': [1080, 810],
  'iPad 10.2 portrait': [810, 1080],
  'iPad mini landscape, with the bars of Safari': [1133, 660],
  'iPad Pro 11 landscape': [1194, 834],
  'MacBook Pro 14': [1512, 860],
} as const;

describe('layOutCards', () => {
  for (const [name, [width, height]] of Object.entries(SCREENS)) {
    it.each([6, 12])(`places %i cards on ${name}`, (count) => {
      const { centers, size, columns } = layOutCards(count, width, height);
      expect(centers).toHaveLength(count);
      expect(count % columns).toBe(0);
      expect(size).toBeGreaterThanOrEqual(64);

      centers.forEach(({ x, y }, index) => {
        expect(x - size / 2).toBeGreaterThanOrEqual(MARGIN - 0.01);
        expect(x + size / 2).toBeLessThanOrEqual(width - MARGIN + 0.01);
        expect(y - size / 2).toBeGreaterThanOrEqual(TOP_BAND - 0.01);
        expect(y + size / 2).toBeLessThanOrEqual(height - MARGIN + 0.01);
        for (const other of centers.slice(index + 1)) {
          const distance = Math.max(Math.abs(other.x - x), Math.abs(other.y - y));
          expect(distance).toBeGreaterThan(size);
        }
      });
    });
  }

  it('turns the grid with the screen', () => {
    expect(layOutCards(12, 1194, 834).columns).toBe(4);
    expect(layOutCards(12, 834, 1194).columns).toBe(3);
  });
});
