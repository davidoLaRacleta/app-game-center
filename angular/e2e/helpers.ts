import { Page, expect } from '@playwright/test';

export const STORAGE_KEY = 'game-center';
export const GAME_TITLE = 'Memory musical';

export const PLAYERS = [
  { id: '1', name: 'Zoé', avatarId: 'fox', stars: {} },
  { id: '2', name: 'Tom', avatarId: 'dog', stars: { 'music-memory/pairs/medium': 2 } },
];

export type Level = 'Facile' | 'Moyen' | 'Difficile';
export type Mode = 'Les paires' | 'La mélodie' | 'Les couloirs' | 'Course libre';

/** What the pairs mode publishes for tests. Positions are in CSS pixels. */
export interface GameState {
  tries: number;
  columns: number;
  size: number;
  focusedIndex: number | null;
  cards: { x: number; y: number; noteId: string; state: 'hidden' | 'shown' | 'found' }[];
}

/** Prepares two players, unless the app has already saved something. */
export async function savePlayers(page: Page): Promise<void> {
  await page.addInitScript(
    ([key, data]) => {
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, data);
      }
    },
    [STORAGE_KEY, JSON.stringify({ version: 1, muted: false, profiles: PLAYERS })],
  );
}

/** Asks the game to publish its state. */
export async function enableTestAccess(page: Page): Promise<void> {
  await page.addInitScript(() => Object.assign(window, { gameCenterTest: {} }));
}

export async function choosePlayer(page: Page, name = 'Zoé'): Promise<void> {
  await page.getByRole('button', { name }).click();
  await expect(page.getByRole('link', { name: `${name}, changer de joueur` })).toBeVisible();
}

export const gameTile = (page: Page) => page.getByRole('link', { name: GAME_TITLE });
export const endScreen = (page: Page) => page.getByRole('dialog', { name: 'Bravo !' });

export const modeLink = (page: Page, mode: Mode = 'Les paires') =>
  page.getByRole('link', { name: mode });

/** From the home screen to the pairs, ready to be played. */
export async function startLevel(page: Page, level: Level = 'Facile'): Promise<void> {
  await gameTile(page).click();
  await modeLink(page).click();
  await page.getByRole('link', { name: level }).click();
  await waitForCards(page);
}

/** Opens the app and starts the game. */
export async function openGame(page: Page, level?: Level): Promise<void> {
  await page.goto('/');
  await choosePlayer(page);
  await startLevel(page, level);
}

/** State of the game on the screen, or null while there is none. */
export async function readGame(page: Page): Promise<GameState | null> {
  return page.evaluate(() => {
    const { gameCenterTest } = window as unknown as {
      gameCenterTest?: { readState?: () => GameState };
    };
    return document.querySelector('canvas') ? (gameCenterTest?.readState?.() ?? null) : null;
  });
}

export async function game(page: Page): Promise<GameState> {
  return (await readGame(page))!;
}

/** Waits for a new game. The previous one may still be published after a replay. */
export async function waitForCards(page: Page): Promise<void> {
  await expect
    .poll(async () => (await readGame(page))?.cards.every(({ state }) => state === 'hidden'))
    .toBe(true);
}

export type Tap = (page: Page, index: number) => Promise<void>;

export const clickCard: Tap = async (page, index) => {
  const { x, y } = (await game(page)).cards[index];
  await page.mouse.click(x, y);
};

export const touchCard: Tap = async (page, index) => {
  const { x, y } = (await game(page)).cards[index];
  await page.touchscreen.tap(x, y);
};

/** Moves the keyboard frame to the card, then flips it. */
export const typeCard: Tap = async (page, index) => {
  if ((await game(page)).focusedIndex === null) {
    await page.keyboard.press('ArrowRight');
  }
  const { columns, focusedIndex } = await game(page);
  const from = focusedIndex!;
  const rows = Math.floor(index / columns) - Math.floor(from / columns);
  const steps = (index % columns) - (from % columns);
  for (let i = 0; i < Math.abs(rows); i++) {
    await page.keyboard.press(rows > 0 ? 'ArrowDown' : 'ArrowUp');
  }
  for (let i = 0; i < Math.abs(steps); i++) {
    await page.keyboard.press(steps > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  expect((await game(page)).focusedIndex).toBe(index);
  await page.keyboard.press('Space');
};

/** Indexes of the pairs that are still to be found. */
export async function remainingPairs(page: Page): Promise<[number, number][]> {
  const { cards } = await game(page);
  const pairs = new Map<string, number[]>();
  cards.forEach(({ noteId, state }, index) => {
    if (state !== 'found') {
      pairs.set(noteId, [...(pairs.get(noteId) ?? []), index]);
    }
  });
  return [...pairs.values()] as [number, number][];
}

export async function findPair(page: Page, pair: [number, number], tap = clickCard): Promise<void> {
  for (const index of pair) {
    await tap(page, index);
  }
  await expect
    .poll(async () => {
      const { cards } = await game(page);
      return pair.map((index) => cards[index].state);
    })
    .toEqual(['found', 'found']);
}

/** Finds the remaining pairs without a mistake, until the end screen. */
export async function finishGame(page: Page, tap = clickCard): Promise<void> {
  for (const pair of await remainingPairs(page)) {
    await findPair(page, pair, tap);
  }
  await expect(endScreen(page)).toBeVisible();
}
