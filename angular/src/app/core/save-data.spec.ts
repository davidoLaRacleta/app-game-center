import { EMPTY_SAVE, cleanName, parseSaveData } from './save-data';

describe('parseSaveData', () => {
  const profile = {
    id: '1',
    name: 'Zoé',
    avatarId: 'fox',
    stars: { 'music-memory/pairs/easy': 3 },
  };
  const parse = (data: unknown) => parseSaveData(JSON.stringify(data));

  it('starts empty without saved data', () => {
    expect(parseSaveData(null)).toEqual(EMPTY_SAVE);
  });

  it('reads valid data unchanged', () => {
    const data = { version: 1, muted: true, volume: 0.4, profiles: [profile] };
    expect(parse(data)).toEqual(data);
  });

  it('reads a save made before the volume existed', () => {
    const data = { version: 1, muted: true, profiles: [profile] };
    expect(parse(data)).toEqual({ ...data, volume: 1 });
  });

  it.each([0, 0.05, 1.5, -1, '0.5', null])('replaces the volume %j, and only it', (volume) => {
    const data = { version: 1, muted: true, volume, profiles: [profile] };
    expect(parse(data)).toEqual({ ...data, volume: 1 });
  });

  it.each(['', '{"version":1', 'null', '[]', '42', '{}', '{"version":2,"profiles":[]}'])(
    'reports %j as unreadable',
    (raw) => expect(parseSaveData(raw)).toBeUndefined(),
  );

  it('replaces missing fields', () => {
    expect(parse({ version: 1 })).toEqual(EMPTY_SAVE);
    expect(parse({ version: 1, muted: 'yes', profiles: {} })).toEqual(EMPTY_SAVE);
  });

  it('keeps valid profiles and drops the others', () => {
    const invalid = [
      null,
      'Zoé',
      { ...profile, id: 2 },
      { ...profile, id: 'x' },
      { ...profile, id: '2', name: '  ' },
      { ...profile, id: '2', name: 5 },
      { ...profile, name: 'Same id' },
    ];
    expect(parse({ version: 1, profiles: [profile, ...invalid] })?.profiles).toEqual([profile]);
  });

  it('keeps valid results and drops the others', () => {
    const stars = {
      'music-memory/pairs/easy': 2,
      'music-memory/pairs/medium': 4,
      'music-memory/pairs/hard': '3',
      'music-memory/pairs/extreme': 1,
      music: 1,
    };
    const data = parse({ version: 1, profiles: [{ ...profile, stars }] });
    expect(data?.profiles[0].stars).toEqual({ 'music-memory/pairs/easy': 2 });
    expect(
      parse({ version: 1, profiles: [{ ...profile, stars: 'x' }] })?.profiles[0].stars,
    ).toEqual({});
  });

  it('keeps the stars of a profile whose avatar is unknown', () => {
    const data = parse({ version: 1, profiles: [{ ...profile, avatarId: 'dragon' }] });
    expect(data?.profiles).toEqual([{ ...profile, avatarId: 'cat' }]);
  });
});

describe('cleanName', () => {
  it('removes useless spaces and limits the length', () => {
    expect(cleanName('  Jean   Paul ')).toBe('Jean Paul');
    expect(cleanName('Maximilienne-Rose')).toBe('Maximilienne');
    expect(cleanName('   ')).toBe('');
  });
});
