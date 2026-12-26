import { Page, expect } from '@playwright/test';

export const STORAGE_KEY = 'game-center';

export const PLAYERS = [
  { id: '1', name: 'Zoé', avatarId: 'fox', stars: {} },
  { id: '2', name: 'Tom', avatarId: 'dog', stars: { 'demo/tap/medium': 2 } },
];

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

export async function choosePlayer(page: Page, name = 'Zoé'): Promise<void> {
  await page.getByRole('button', { name }).click();
  await expect(page.getByRole('link', { name: `${name}, changer de joueur` })).toBeVisible();
}

/** Opens the app and starts the demo game in easy. */
export async function openGame(page: Page): Promise<void> {
  await page.goto('/');
  await choosePlayer(page);
  await page.getByRole('link', { name: 'Démo' }).click();
  await page.getByRole('link', { name: 'Facile' }).click();
}

/** Plays the demo game until its end screen. */
export async function finishGame(page: Page): Promise<void> {
  await expect(page.locator('canvas')).toBeVisible();
  const { width, height } = page.viewportSize()!;
  await expect(async () => {
    await page.mouse.click(width / 2, height / 2);
    await expect(page.getByRole('dialog', { name: 'Bravo !' })).toBeVisible({ timeout: 100 });
  }).toPass();
}
