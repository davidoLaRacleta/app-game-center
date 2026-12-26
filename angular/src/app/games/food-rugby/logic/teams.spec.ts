import { TEAMS, pickTeam } from './teams';

describe('teams', () => {
  it('can pick each of the nine teams', () => {
    const picked = TEAMS.map((_, index) => pickTeam(() => (index + 0.5) / TEAMS.length));
    expect(picked).toEqual(TEAMS);
    expect(new Set(picked.map(({ id }) => id)).size).toBe(9);
    expect(pickTeam(() => 0)).toBe(TEAMS[0]);
    expect(pickTeam(() => 0.9999)).toBe(TEAMS[8]);
  });

  it('gives each team its own shirt', () => {
    expect(new Set(TEAMS.map(({ shirt }) => shirt)).size).toBe(9);
  });
});
