import { GAMES } from './game-registry';

describe('GAMES', () => {
  it('has unique game ids', () => {
    const ids = GAMES.map(({ id }) => id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(GAMES)('gives $id at least one mode, with unique ids', ({ modes }) => {
    expect(modes.length).toBeGreaterThan(0);
    expect(new Set(modes.map(({ id }) => id)).size).toBe(modes.length);
  });
});
