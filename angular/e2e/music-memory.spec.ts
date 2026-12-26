import { Page, expect, test } from '@playwright/test';
import {
  Level,
  clickCard,
  enableTestAccess,
  findPair,
  finishGame,
  game,
  openGame,
  remainingPairs,
  savePlayers,
} from './helpers';

const states = async (page: Page) => (await game(page)).cards.map(({ state }) => state);
const countOf = async (page: Page, wanted: string) =>
  (await states(page)).filter((state) => state === wanted).length;

/** Flips two different cards, and waits until they turn back. */
async function miss(page: Page): Promise<void> {
  const [[first], [second]] = await remainingPairs(page);
  await clickCard(page, first);
  await clickCard(page, second);
  await expect.poll(() => countOf(page, 'shown')).toBe(2);
  await expect.poll(() => countOf(page, 'shown')).toBe(0);
}

test.beforeEach(async ({ page }) => {
  await savePlayers(page);
  await enableTestAccess(page);
});

for (const [level, count] of [
  ['Facile', 6],
  ['Moyen', 12],
  ['Difficile', 12],
] as [Level, number][]) {
  test(`a perfect play in ${level}`, async ({ page }) => {
    await openGame(page, level);
    expect(await states(page)).toEqual(Array(count).fill('hidden'));
    await finishGame(page);
    expect((await game(page)).tries).toBe(count / 2);
    await expect(page.getByRole('img', { name: '3 étoiles sur 3' })).toBeVisible();
  });
}

test('the first card can be heard again without counting a try', async ({ page }) => {
  await openGame(page);
  const [pair] = await remainingPairs(page);
  await clickCard(page, pair[0]);
  await clickCard(page, pair[0]);
  await clickCard(page, pair[0]);
  expect((await game(page)).tries).toBe(0);
  await clickCard(page, pair[1]);
  await expect.poll(() => countOf(page, 'found')).toBe(2);
  expect((await game(page)).tries).toBe(1);
});

test('a miss stays visible for a second, during which other cards do not react', async ({
  page,
}) => {
  await openGame(page);
  const [[first], [second], [third]] = await remainingPairs(page);
  await clickCard(page, first);
  await clickCard(page, second);
  await expect.poll(() => countOf(page, 'shown')).toBe(2);
  await clickCard(page, third);
  const { cards, tries } = await game(page);
  expect([first, second, third].map((index) => cards[index].state)).toEqual([
    'shown',
    'shown',
    'hidden',
  ]);
  expect(tries).toBe(1);

  await expect.poll(() => countOf(page, 'hidden')).toBe(6);
  await clickCard(page, third);
  await expect.poll(async () => (await game(page)).cards[third].state).toBe('shown');
});

test('the stars depend on the number of tries', async ({ page }) => {
  await openGame(page);
  for (let i = 0; i < 4; i++) {
    await miss(page);
  }
  await finishGame(page);
  expect((await game(page)).tries).toBe(7);
  await expect(page.getByRole('img', { name: '2 étoiles sur 3' })).toBeVisible();
});

test('hiding the page freezes the second of a miss', async ({ page }) => {
  await openGame(page);
  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  const [[first], [second]] = await remainingPairs(page);
  await clickCard(page, first);
  await clickCard(page, second);
  await expect.poll(() => countOf(page, 'shown')).toBe(2);

  await setHidden(true);
  await page.waitForTimeout(1500);
  expect(await countOf(page, 'shown')).toBe(2);
  await setHidden(false);
  await expect.poll(() => countOf(page, 'shown')).toBe(0);
});

test('the game can be finished with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openGame(page);
  const [pair] = await remainingPairs(page);
  await findPair(page, pair);
  await finishGame(page);
});

test('nothing is published for a real player', async ({ browser }) => {
  const page = await browser.newPage();
  await savePlayers(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Zoé' }).click();
  await page.getByRole('link', { name: 'Memory musical' }).click();
  await page.getByRole('link', { name: 'Les paires' }).click();
  await page.getByRole('link', { name: 'Facile' }).click();
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => 'gameCenterTest' in window)).toBe(false);
  await page.close();
});
