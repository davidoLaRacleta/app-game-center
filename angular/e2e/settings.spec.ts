import { Page, expect, test } from '@playwright/test';
import {
  choosePlayer,
  enableTestAccess,
  endScreen,
  finishGame,
  gameTile,
  modeLink,
  openGame,
  savePlayers,
  startLevel,
  typeCard,
  waitForCards,
} from './helpers';
import { reproduce, typeKey } from './melody-helpers';

const gear = (page: Page) => page.getByRole('button', { name: /^Réglages/ });
const title = (page: Page) => page.getByRole('heading', { name: 'Réglages' });
const slider = (page: Page) => page.getByRole('slider', { name: 'Volume' });
const dialog = (page: Page) => page.getByRole('dialog');

async function openSettings(page: Page): Promise<void> {
  await page.goto('/profiles');
  await gear(page).hover();
  await page.mouse.down();
  await expect(title(page)).toBeVisible();
  await page.mouse.up();
}

/** Moves with the arrows until the element has the focus. */
async function moveTo(page: Page, name: string | RegExp): Promise<void> {
  const target = page.getByRole('button', { name }).or(page.getByRole('link', { name }));
  await expect(target).toBeVisible();
  await expect(async () => {
    await page.keyboard.press('ArrowRight');
    await expect(target).toBeFocused({ timeout: 50 });
  }).toPass({ intervals: [0] });
}

test.beforeEach(async ({ page }) => {
  await savePlayers(page);
  await enableTestAccess(page);
});

const holds: Record<string, [(page: Page) => Promise<void>, (page: Page) => Promise<void>]> = {
  mouse: [
    async (page) => {
      await gear(page).hover();
      await page.mouse.down();
    },
    (page) => page.mouse.up(),
  ],
  touch: [
    (page) => gear(page).dispatchEvent('pointerdown', { pointerType: 'touch', button: 0 }),
    (page) => gear(page).dispatchEvent('pointerup', { pointerType: 'touch' }),
  ],
  keyboard: [
    async (page) => {
      await gear(page).focus();
      await page.keyboard.down('Enter');
    },
    (page) => page.keyboard.up('Enter'),
  ],
};
for (const [name, [press, release]] of Object.entries(holds)) {
  test(`the settings open after a long press only, with the ${name}`, async ({ page }) => {
    await page.goto('/');
    await press(page);
    await page.waitForTimeout(1500);
    await release(page);
    await page.waitForTimeout(2000);
    await expect(title(page)).toBeHidden();

    await press(page);
    await page.waitForTimeout(2000);
    await expect(title(page)).toBeHidden();
    await expect(title(page)).toBeVisible();

    // Neither a reload nor the address opens them again.
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Qui joue ?' })).toBeVisible();
  });
}

test('leaving the button cancels the long press', async ({ page }) => {
  await page.goto('/');
  await gear(page).hover();
  await page.mouse.down();
  await page.mouse.move(300, 500);
  await page.waitForTimeout(3300);
  await expect(title(page)).toBeHidden();
});

test('the volume is applied to the games and kept', async ({ page }) => {
  await page.addInitScript(() => {
    const gains: GainNode[] = [];
    Object.assign(window, { gains });
    const createGain = AudioContext.prototype.createGain;
    AudioContext.prototype.createGain = function () {
      const gain = createGain.call(this);
      gains.push(gain);
      return gain;
    };
  });
  // The first gain of the app is the main volume, the others belong to the notes.
  const gains = () =>
    page.evaluate(() =>
      (window as unknown as { gains: GainNode[] }).gains.map(({ gain }) => gain.value),
    );

  await openSettings(page);
  await expect(slider(page)).toHaveValue('100');
  const before = (await gains()).length;
  await slider(page).press('ArrowLeft');
  await slider(page).press('ArrowLeft');
  await expect(page.getByText('80 %')).toBeVisible();
  await expect.poll(async () => (await gains())[0]).toBeCloseTo(0.8, 2);
  // A note lets the parent hear the choice.
  expect((await gains()).length).toBeGreaterThan(before);

  // Also under a finger, which has a large bar to aim at.
  const box = (await slider(page).boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + 6);
  await expect(slider(page)).toHaveValue(/^[56]0$/);
  const chosen = Number(await slider(page).inputValue());

  await openGame(page);
  expect((await gains())[0]).toBeCloseTo(chosen / 100, 2);
  await openSettings(page);
  await expect(slider(page)).toHaveValue(String(chosen));
});

test('stars are reset and players deleted one at a time, for good', async ({ page }) => {
  await page.goto('/');
  await choosePlayer(page);
  await startLevel(page);
  await finishGame(page);
  await openSettings(page);

  const reset = page.getByRole('button', { name: /^Remettre à zéro les étoiles/ });
  await expect(reset).toHaveCount(2);
  await page.getByRole('button', { name: 'Remettre à zéro les étoiles de Zoé' }).click();
  await expect(dialog(page)).toContainText('Remettre à zéro les étoiles de Zoé ?');
  await dialog(page).getByRole('button', { name: 'Annuler' }).click();
  await expect(reset).toHaveCount(2);
  await page.getByRole('button', { name: 'Remettre à zéro les étoiles de Zoé' }).click();
  await dialog(page).getByRole('button', { name: 'Remettre à zéro' }).click();
  await expect(reset).toHaveCount(1);

  await page.goto('/');
  await choosePlayer(page);
  await expect(gameTile(page).getByRole('img')).toHaveAccessibleName('0 étoile');
  await page.getByRole('link', { name: 'Zoé, changer de joueur' }).click();
  await choosePlayer(page, 'Tom');
  await expect(gameTile(page).getByRole('img')).toHaveAccessibleName('2 étoiles');

  await openSettings(page);
  await page.getByRole('button', { name: 'Supprimer Tom' }).click();
  await dialog(page).getByRole('button', { name: 'Supprimer' }).click();
  await page.getByRole('button', { name: 'Supprimer Zoé' }).click();
  await dialog(page).getByRole('button', { name: 'Supprimer' }).click();
  await page.getByRole('link', { name: 'Retour' }).click();
  for (const reopened of [false, true]) {
    if (reopened) {
      await page.reload();
    }
    await expect(page.getByRole('link', { name: 'Nouveau joueur' })).toBeVisible();
    await expect(page.getByRole('button')).toHaveCount(1);
  }
});

test('every target of the settings is at least 64 px and fits the width', async ({ page }) => {
  await openSettings(page);
  const { width, height } = page.viewportSize()!;
  for (const portrait of [false, true]) {
    if (portrait) {
      await page.setViewportSize({
        width: Math.min(width, height),
        height: Math.max(width, height),
      });
    }
    const check = async (targets: ReturnType<Page['locator']>, count: number) => {
      await expect(targets).toHaveCount(count);
      for (const target of await targets.all()) {
        const box = (await target.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(64);
        expect(box.height).toBeGreaterThanOrEqual(64);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize()!.width);
      }
    };
    // Sound, volume, one reset, two deletions, back.
    await check(page.locator('a, button, input'), 6);
    await page.getByRole('button', { name: 'Supprimer Tom' }).click();
    await check(dialog(page).getByRole('button'), 2);
    await dialog(page).getByRole('button', { name: 'Annuler' }).click();
  }
});

test('the whole app can be used with the keyboard only', async ({ page }) => {
  test.slow();
  const { keyboard } = page;
  await page.goto('/');
  await moveTo(page, 'Zoé');
  await keyboard.press('Enter');
  await moveTo(page, 'Memory musical');
  await keyboard.press('Enter');
  await moveTo(page, 'Les paires');
  await keyboard.press('Enter');
  await moveTo(page, 'Facile');
  await keyboard.press('Enter');
  await waitForCards(page);
  await finishGame(page, typeCard);
  await keyboard.press('Escape');

  await moveTo(page, 'Memory musical');
  await keyboard.press('Space');
  await moveTo(page, 'La mélodie');
  await keyboard.press('Space');
  await moveTo(page, 'Facile');
  await keyboard.press('Space');
  await expect(page.locator('canvas')).toBeVisible();
  // The state of the cards stays published until the melody replaces it.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const { gameCenterTest } = window as unknown as {
          gameCenterTest: { readState: () => object };
        };
        return 'sequence' in gameCenterTest.readState();
      }),
    )
    .toBe(true);
  for (let round = 0; round < 4; round++) {
    await reproduce(page, typeKey);
  }
  await expect(endScreen(page)).toBeVisible();
  await keyboard.press('Escape');

  await moveTo(page, 'Zoé, changer de joueur');
  await keyboard.press('Enter');
  await moveTo(page, /^Réglages/);
  await keyboard.down('Space');
  await expect(title(page)).toBeVisible();
  await keyboard.up('Space');
  await moveTo(page, 'Supprimer Tom');
  await keyboard.press('Enter');
  await expect(dialog(page).getByRole('button', { name: 'Annuler' })).toBeFocused();
  await keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(page.getByRole('button', { name: 'Supprimer Tom' })).toBeFocused();
  await keyboard.press('Enter');
  await expect(dialog(page)).toBeVisible();
  // The arrows stay inside the dialog: the third one is back on the second button.
  for (let i = 0; i < 3; i++) {
    await keyboard.press('ArrowRight');
  }
  await expect(dialog(page).getByRole('button', { name: 'Supprimer' })).toBeFocused();
  await keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Supprimer Tom' })).toBeHidden();
  await keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Zoé' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Tom' })).toBeHidden();
});

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`confetti and pressed look with the motion preference "${reducedMotion}"`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion });
    await openGame(page);
    await finishGame(page);
    const pieces = page.locator('app-confetti span');
    const replay = page.getByRole('button', { name: 'Rejouer' });
    if (reducedMotion === 'reduce') {
      await expect(pieces.first()).toBeHidden();
    } else {
      await expect(pieces.first()).toBeVisible();
    }

    const look = () =>
      replay.evaluate((element) => {
        const { transform, filter } = getComputedStyle(element);
        return { transform, filter };
      });
    // Also proves that the confetti let the button be reached.
    await replay.hover();
    expect(await look()).toEqual({ transform: 'none', filter: 'none' });
    await page.mouse.down();
    if (reducedMotion === 'reduce') {
      expect(await look()).toEqual({ transform: 'none', filter: 'brightness(0.8)' });
    } else {
      await expect
        .poll(look)
        .toEqual({ transform: 'matrix(0.94, 0, 0, 0.94, 0, 0)', filter: 'none' });
    }
    await page.mouse.up();
    await waitForCards(page);
    await expect(modeLink(page)).toBeHidden();
  });
}
