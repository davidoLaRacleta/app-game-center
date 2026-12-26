import { Page, expect, test } from '@playwright/test';
import {
  STORAGE_KEY,
  choosePlayer,
  enableTestAccess,
  finishGame,
  gameTile,
  modeLink,
  openGame,
  savePlayers,
  startLevel,
} from './helpers';

const total = (page: Page) => gameTile(page).getByRole('img');

test.beforeEach(({ page }) => enableTestAccess(page));

test('a new player finds their stars again, and nothing leaves the device', async ({ page }) => {
  const sent: string[] = [];
  page.on('request', (request) => sent.push(request.url() + (request.postData() ?? '')));

  await page.goto('/');
  await page.getByRole('link', { name: 'Nouveau joueur' }).click();
  await expect(page.getByRole('button', { name: 'Créer le joueur' })).toBeDisabled();
  await page.getByRole('textbox', { name: 'Ton nom' }).fill('Lili');
  await page
    .locator('label')
    .filter({ has: page.getByRole('radio', { name: 'Hibou' }) })
    .click();
  await page.getByRole('button', { name: 'Créer le joueur' }).click();

  await expect(total(page)).toHaveAccessibleName('0 étoile');
  await startLevel(page);
  await finishGame(page);

  await page.reload();
  await choosePlayer(page, 'Lili');
  await expect(total(page)).toHaveAccessibleName('3 étoiles');
  await gameTile(page).click();
  await modeLink(page).click();
  await expect(
    page.getByRole('link', { name: 'Facile' }).getByRole('img', { name: '3 étoiles sur 3' }),
  ).toBeVisible();

  expect(sent.length).toBeGreaterThan(0);
  expect(sent.filter((request) => /lili|stars|etoile/i.test(request))).toEqual([]);
});

test('each player has their own stars', async ({ page }) => {
  await savePlayers(page);
  await openGame(page);
  await finishGame(page);
  await page.getByRole('dialog').getByRole('button', { name: 'Accueil' }).click();
  await expect(total(page)).toHaveAccessibleName('3 étoiles');

  await page.getByRole('link', { name: 'Zoé, changer de joueur' }).click();
  await choosePlayer(page, 'Tom');
  await expect(total(page)).toHaveAccessibleName('2 étoiles');
});

test('damaged data does not block the app', async ({ page }) => {
  await page.goto('/');
  await page.evaluate((key) => localStorage.setItem(key, '{damaged'), STORAGE_KEY);
  await page.reload();
  await page.getByRole('link', { name: 'Nouveau joueur' }).click();
  await page.getByRole('textbox').fill('Lili');
  // A disabled submit button blocks Enter, and it is enabled one render after the input.
  await expect(page.getByRole('button', { name: 'Créer le joueur' })).toBeEnabled();
  await page.keyboard.press('Enter');
  await expect(gameTile(page)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Lili' })).toBeVisible();
});

test('a player can be created with the keyboard only', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Nouveau joueur' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');

  const name = page.getByRole('textbox');
  await expect(name).toBeVisible();
  await expect(async () => {
    await page.keyboard.press('Tab');
    await expect(name).toBeFocused({ timeout: 50 });
  }).toPass();
  await page.keyboard.type('Lii');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.type('l');
  await expect(name).toHaveValue('Lili');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: 'Chat' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: 'Chien' })).toBeChecked();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'Lili, changer de joueur' })).toBeVisible();
});

test('every target of the new screens is at least 64 px and fits the width', async ({ page }) => {
  await savePlayers(page);
  const checkTargets = async (count: number) => {
    const targets = page.locator('a:visible, button:visible, label:visible, .name:visible');
    await expect(targets).toHaveCount(count);
    for (const target of await targets.all()) {
      const box = (await target.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(64);
      expect(box.height).toBeGreaterThanOrEqual(64);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
    }
  };

  for (const portrait of [false, true]) {
    const { width, height } = page.viewportSize()!;
    if (portrait) {
      await page.setViewportSize({
        width: Math.min(width, height),
        height: Math.max(width, height),
      });
    }
    await page.goto('/profiles/new');
    await checkTargets(11);
    await page.goto('/');
    await checkTargets(3);
    await choosePlayer(page);
    await checkTargets(2);
    await gameTile(page).click();
    await checkTargets(3);
    await modeLink(page).click();
    await checkTargets(4);
  }
});
