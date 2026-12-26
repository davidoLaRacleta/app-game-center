import { publishForTests } from './test-access';

describe('publishForTests', () => {
  const target = window as { gameCenterTest?: { readState?: () => unknown; advance?: unknown } };
  afterEach(() => delete target.gameCenterTest);

  it('publishes nothing for a player', () => {
    const before = Object.keys(window);
    publishForTests(
      () => 'state',
      () => undefined,
    );
    expect('gameCenterTest' in window).toBe(false);
    expect(Object.keys(window)).toEqual(before);
  });

  it('gives the state to a test that asked for it', () => {
    target.gameCenterTest = {};
    publishForTests(() => 'state');
    expect(target.gameCenterTest.readState?.()).toBe('state');
  });
});
