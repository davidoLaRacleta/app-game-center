/**
 * End-to-end tests cannot see what a canvas shows. A game gives them its state here,
 * but only if the test has created this object before the app starts. A game where time
 * matters can also be advanced, so that a test does not have to wait.
 */
export function publishForTests(readState: () => unknown, advance?: (ms: number) => void): void {
  const { gameCenterTest } = window as {
    gameCenterTest?: { readState?: () => unknown; advance?: (ms: number) => void };
  };
  if (gameCenterTest) {
    gameCenterTest.readState = readState;
    gameCenterTest.advance = advance;
  }
}
