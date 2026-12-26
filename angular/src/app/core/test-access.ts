/**
 * End-to-end tests cannot see what a canvas shows. A game gives them its state here,
 * but only if the test has created this object before the app starts.
 */
export function publishForTests(readState: () => unknown): void {
  const { gameCenterTest } = window as { gameCenterTest?: { readState?: () => unknown } };
  if (gameCenterTest) {
    gameCenterTest.readState = readState;
  }
}
