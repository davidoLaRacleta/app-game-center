import { Page, expect, test } from '@playwright/test';
import { choosePlayer, openGame, savePlayers } from './helpers';

const canvas = (page: Page) => page.locator('canvas');
const endScreen = (page: Page) => page.getByRole('dialog', { name: 'Bravo !' });
const activeOscillators = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { activeOscillators: Set<unknown> }).activeOscillators.size,
  );
const startedOscillators = (page: Page) =>
  page.evaluate(() => (window as unknown as { startedOscillators: number }).startedOscillators);

/** The shape of the demo game is at the center of the screen. */
async function center(page: Page): Promise<{ x: number; y: number }> {
  const { width, height } = page.viewportSize()!;
  return { x: width / 2, y: height / 2 };
}

/** Taps until the game has heard it: the scene starts a few frames after the canvas appears. */
async function waitUntilPlayable(page: Page, tap: () => Promise<void>): Promise<void> {
  await expect(canvas(page)).toBeVisible();
  const before = await startedOscillators(page);
  await expect(async () => {
    await tap();
    expect(await startedOscillators(page)).toBeGreaterThan(before);
  }).toPass({ intervals: [100] });
}

test.beforeEach(async ({ page }) => {
  await savePlayers(page);
  // Counts the oscillators that are playing or scheduled.
  await page.addInitScript(() => {
    const active = new Set<OscillatorNode>();
    const state = window as unknown as {
      activeOscillators: Set<OscillatorNode>;
      startedOscillators: number;
    };
    state.activeOscillators = active;
    state.startedOscillators = 0;
    const createOscillator = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      const oscillator = createOscillator.call(this);
      const start = oscillator.start.bind(oscillator);
      oscillator.start = (when) => {
        active.add(oscillator);
        state.startedOscillators++;
        start(when);
      };
      oscillator.addEventListener('ended', () => active.delete(oscillator));
      return oscillator;
    };
  });
});

test('the home screen shows the games without downloading Phaser', async ({ page }) => {
  const scripts: string[] = [];
  page.on('response', async (response) => {
    if (response.request().resourceType() === 'script') {
      scripts.push(await response.text());
    }
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await choosePlayer(page);
  await page.getByRole('link', { name: 'Démo' }).click();
  const tile = page.getByRole('link', { name: 'Facile' });
  await expect(tile).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.filter((script) => script.includes('WebGLRenderer'))).toHaveLength(0);

  // Proves that the check above can detect Phaser.
  await tile.click();
  await expect(canvas(page)).toBeVisible();
  expect(scripts.filter((script) => script.includes('WebGLRenderer'))).toHaveLength(1);
});

test('unknown addresses go back home', async ({ page }) => {
  await page.goto('/');
  await choosePlayer(page);
  for (const url of [
    '/play/nope/tap/easy',
    '/play/demo/nope/easy',
    '/play/demo/tap/nope',
    '/games/nope',
    '/games/demo/nope',
    '/nope',
  ]) {
    // Without reloading, which would ask for the player again.
    await page.evaluate((address) => {
      history.pushState(null, '', address);
      dispatchEvent(new PopStateEvent('popstate'));
    }, url);
    await expect.poll(() => new URL(page.url()).pathname).toBe('/');
    await expect(page.getByRole('link', { name: 'Démo' })).toBeVisible();
  }
});

const inputs: Record<string, (page: Page) => Promise<void>> = {
  mouse: async (page) => {
    const { x, y } = await center(page);
    await page.mouse.click(x, y);
  },
  touch: async (page) => {
    const { x, y } = await center(page);
    await page.touchscreen.tap(x, y);
  },
  keyboard: (page) => page.keyboard.press('Space'),
};

for (const [name, tap] of Object.entries(inputs)) {
  test(`a whole play, then replay, with the ${name}`, async ({ page }) => {
    await page.goto('/');
    const steps = [
      page.getByRole('button', { name: 'Zoé' }),
      page.getByRole('link', { name: 'Démo' }),
      page.getByRole('link', { name: 'Facile' }),
    ];
    for (const step of steps) {
      if (name === 'keyboard') {
        await expect(step).toBeVisible();
        await page.keyboard.press('ArrowRight');
        await expect(step).toBeFocused();
        await page.keyboard.press('Space');
      } else {
        await (name === 'touch' ? step.tap() : step.click());
      }
    }

    await waitUntilPlayable(page, () => tap(page));
    const alreadyHeard = await startedOscillators(page);
    for (let i = alreadyHeard; i < 5; i++) {
      await tap(page);
    }
    await expect(endScreen(page)).toBeVisible();
    await expect(page.getByRole('img', { name: '3 étoiles sur 3' })).toBeVisible();
    expect(await startedOscillators(page)).toBe(5);

    const replay = page.getByRole('button', { name: 'Rejouer' });
    if (name === 'keyboard') {
      await page.keyboard.press('ArrowRight');
      await expect(replay).toBeFocused();
      await page.keyboard.press('Enter');
    } else {
      await (name === 'touch' ? replay.tap() : replay.click());
    }
    await expect(endScreen(page)).toBeHidden();
    await expect(canvas(page)).toHaveCount(1);
    await waitUntilPlayable(page, () => tap(page));

    if (name === 'keyboard') {
      await page.keyboard.press('Escape');
      await expect(page.getByRole('link', { name: 'Démo' })).toBeVisible();
    }
  });
}

test('entering and leaving 10 times leaves no canvas and no sound', async ({ page }) => {
  await page.goto('/');
  await choosePlayer(page);
  for (let i = 0; i < 10; i++) {
    await page.getByRole('link', { name: 'Démo' }).click();
    await page.getByRole('link', { name: 'Facile' }).click();
    await waitUntilPlayable(page, () => inputs['mouse'](page));
    await page.getByRole('button', { name: 'Accueil' }).click();
    await expect(page.getByRole('link', { name: 'Démo' })).toBeVisible();
    await expect(canvas(page)).toHaveCount(0);
    // Notes last 600 ms: this only passes if leaving cuts them.
    await expect.poll(() => activeOscillators(page), { timeout: 400, intervals: [20] }).toBe(0);
  }
  await page.getByRole('link', { name: 'Démo' }).click();
  await page.getByRole('link', { name: 'Facile' }).click();
  await waitUntilPlayable(page, () => inputs['mouse'](page));
});

test('very fast taps finish the game normally', async ({ page }) => {
  await openGame(page);
  await waitUntilPlayable(page, () => inputs['touch'](page));
  const { x, y } = await center(page);
  await Promise.all(Array.from({ length: 20 }, () => page.touchscreen.tap(x, y)));
  await expect(endScreen(page)).toBeVisible();
  expect(await startedOscillators(page)).toBe(5);
  await expect(page.getByRole('button', { name: 'Rejouer' })).toBeVisible();
});

test('rotating the screen keeps the play going', async ({ page }) => {
  await openGame(page);
  await waitUntilPlayable(page, () => inputs['mouse'](page));
  const heard = await startedOscillators(page);

  const { width, height } = page.viewportSize()!;
  const portrait = { width: Math.min(width, height), height: Math.max(width, height) };
  await page.setViewportSize(portrait);
  await expect.poll(() => canvas(page).boundingBox()).toEqual({ x: 0, y: 0, ...portrait });

  await inputs['mouse'](page);
  await expect.poll(() => startedOscillators(page)).toBe(heard + 1);
  await expect(page.getByRole('button', { name: 'Accueil' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Couper le son' })).toBeInViewport({ ratio: 1 });
});

test('every button is at least 64 px wide and high', async ({ page }) => {
  await openGame(page);
  await waitUntilPlayable(page, () => inputs['mouse'](page));
  await expect(async () => {
    await inputs['mouse'](page);
    await expect(endScreen(page)).toBeVisible({ timeout: 100 });
  }).toPass();

  const buttons = await page.getByRole('button').all();
  expect(buttons).toHaveLength(4);
  for (const button of buttons) {
    const box = (await button.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(64);
    expect(box.height).toBeGreaterThanOrEqual(64);
  }
});

test('the sound stays off in the next game, and the keyboard returns to the game', async ({
  page,
}) => {
  await openGame(page);
  await waitUntilPlayable(page, () => inputs['mouse'](page));
  await page.getByRole('button', { name: 'Couper le son' }).click();
  const heard = await startedOscillators(page);
  await page.keyboard.press('Space');
  await expect.poll(() => startedOscillators(page)).toBe(heard + 1);

  await page.getByRole('button', { name: 'Accueil' }).click();
  await page.getByRole('link', { name: 'Démo' }).click();
  await page.getByRole('link', { name: 'Facile' }).click();
  await expect(page.getByRole('button', { name: 'Remettre le son' })).toBeVisible();

  // Also after closing and reopening the app.
  await openGame(page);
  await expect(page.getByRole('button', { name: 'Remettre le son' })).toBeVisible();
});

test('a failed download can be retried', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await choosePlayer(page);
  await page.getByRole('link', { name: 'Démo' }).click();
  await page.route('**/*.js', (route) => route.abort());
  await page.getByRole('link', { name: 'Facile' }).click();
  const retry = page.getByRole('button', { name: 'Réessayer' });
  await expect(retry).toBeVisible();
  await expect(page.getByRole('button', { name: 'Accueil' })).toBeVisible();

  await page.unroute('**/*.js');
  await retry.click();
  await waitUntilPlayable(page, () => inputs['mouse'](page));
});
