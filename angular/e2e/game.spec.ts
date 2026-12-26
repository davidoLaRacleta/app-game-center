import { Page, expect, test } from '@playwright/test';
import {
  Tap,
  choosePlayer,
  clickCard,
  enableTestAccess,
  endScreen,
  finishGame,
  game,
  gameTile,
  modeLink,
  openGame,
  remainingPairs,
  savePlayers,
  startLevel,
  touchCard,
  typeCard,
  waitForCards,
} from './helpers';

/** Counters added to the page by the tests. */
interface Counters {
  activeOscillators: Set<unknown>;
  startedOscillators: number;
  activeResizeObservers: Set<unknown>;
}

const canvas = (page: Page) => page.locator('canvas');
const activeOscillators = (page: Page) =>
  page.evaluate(() => (window as unknown as Counters).activeOscillators.size);
const startedOscillators = (page: Page) =>
  page.evaluate(() => (window as unknown as Counters).startedOscillators);
const activeResizeObservers = (page: Page) =>
  page.evaluate(() => (window as unknown as Counters).activeResizeObservers.size);

test.beforeEach(async ({ page }) => {
  await savePlayers(page);
  await enableTestAccess(page);
  // Counts the oscillators that are playing or scheduled, and the size observers in use.
  await page.addInitScript(() => {
    const counters = window as unknown as Counters;
    const active = new Set<unknown>();
    counters.activeOscillators = active;
    counters.startedOscillators = 0;
    const createOscillator = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      const oscillator = createOscillator.call(this);
      const start = oscillator.start.bind(oscillator);
      oscillator.start = (when) => {
        active.add(oscillator);
        counters.startedOscillators++;
        start(when);
      };
      oscillator.addEventListener('ended', () => active.delete(oscillator));
      return oscillator;
    };

    const observers = new Set<unknown>();
    counters.activeResizeObservers = observers;
    const { observe, disconnect } = ResizeObserver.prototype;
    ResizeObserver.prototype.observe = function (...args) {
      observers.add(this);
      observe.apply(this, args);
    };
    ResizeObserver.prototype.disconnect = function () {
      observers.delete(this);
      disconnect.call(this);
    };
  });
});

test('the home screen shows the games without downloading Phaser', async ({ page }) => {
  const scripts: string[] = [];
  page.on('response', async (response) => {
    // Without its content, a response only says that a script already seen has not changed.
    if (response.request().resourceType() === 'script' && response.ok()) {
      scripts.push(await response.text());
    }
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  await choosePlayer(page);
  await gameTile(page).click();
  await modeLink(page).click();
  const level = page.getByRole('link', { name: 'Facile' });
  await expect(level).toBeVisible();
  await page.waitForLoadState('networkidle');
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.filter((script) => script.includes('WebGLRenderer'))).toHaveLength(0);

  // Proves that the check above can detect Phaser.
  await level.click();
  await expect(canvas(page)).toBeVisible();
  expect(scripts.filter((script) => script.includes('WebGLRenderer'))).toHaveLength(1);
});

test('unknown addresses go back home', async ({ page }) => {
  await page.goto('/');
  await choosePlayer(page);
  for (const url of [
    '/play/nope/pairs/easy',
    '/play/music-memory/nope/easy',
    '/play/music-memory/pairs/nope',
    '/games/nope',
    '/games/music-memory/nope',
    '/nope',
  ]) {
    // Without reloading, which would ask for the player again.
    await page.evaluate((address) => {
      history.pushState(null, '', address);
      dispatchEvent(new PopStateEvent('popstate'));
    }, url);
    await expect.poll(() => new URL(page.url()).pathname).toBe('/');
    await expect(gameTile(page)).toBeVisible();
  }
});

const inputs: Record<string, Tap> = { mouse: clickCard, touch: touchCard, keyboard: typeCard };

for (const [name, tap] of Object.entries(inputs)) {
  test(`a whole play, then replay, with the ${name}`, async ({ page }) => {
    await page.goto('/');
    const steps = [
      page.getByRole('button', { name: 'Zoé' }),
      gameTile(page),
      modeLink(page),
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

    await waitForCards(page);
    await finishGame(page, tap);
    await expect(page.getByRole('img', { name: '3 étoiles sur 3' })).toBeVisible();
    // One note per card, then the four final notes.
    expect(await startedOscillators(page)).toBe(10);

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
    await waitForCards(page);
    await tap(page, 0);
    await expect.poll(async () => (await game(page)).cards[0].state).toBe('shown');

    if (name === 'keyboard') {
      await page.keyboard.press('Escape');
      await expect(gameTile(page)).toBeVisible();
    }
  });
}

test('entering and leaving 10 times leaves nothing behind', async ({ page }) => {
  await page.goto('/');
  await choosePlayer(page);
  for (let i = 0; i < 10; i++) {
    await startLevel(page);
    await clickCard(page, 0);
    await expect.poll(() => activeOscillators(page)).toBeGreaterThan(0);
    expect(await activeResizeObservers(page)).toBeGreaterThan(0);
    await page.getByRole('button', { name: 'Accueil' }).click();
    await expect(gameTile(page)).toBeVisible();
    await expect(canvas(page)).toHaveCount(0);
    // Notes last 900 ms: this only passes if leaving cuts them.
    await expect.poll(() => activeOscillators(page), { timeout: 500, intervals: [20] }).toBe(0);
    expect(await activeResizeObservers(page)).toBe(0);
  }
  await startLevel(page);
  await clickCard(page, 0);
  await expect.poll(async () => (await game(page)).cards[0].state).toBe('shown');
});

test('very fast taps everywhere do not block the game', async ({ page }) => {
  await openGame(page);
  const { cards } = await game(page);
  await Promise.all(
    Array.from({ length: 30 }, (_, i) => {
      const { x, y } = cards[i % cards.length];
      return page.touchscreen.tap(x, y);
    }),
  );
  // Lets a possible miss turn back.
  await expect
    .poll(async () => (await game(page)).cards.filter(({ state }) => state === 'shown').length)
    .toBeLessThan(2);
  // A card may be left shown: it is then the first card of the next pair.
  const shown = (await game(page)).cards.findIndex(({ state }) => state === 'shown');
  const pairs = await remainingPairs(page);
  if (shown >= 0) {
    pairs.sort((a, b) => Number(b.includes(shown)) - Number(a.includes(shown)));
  }
  for (const pair of pairs) {
    for (const index of pair) {
      if ((await game(page)).cards[index].state === 'hidden') {
        await touchCard(page, index);
      }
    }
  }
  await expect(endScreen(page)).toBeVisible();
});

test('rotating the screen keeps the play going', async ({ page }) => {
  await openGame(page, 'Moyen');
  const [pair, [other]] = await remainingPairs(page);
  await clickCard(page, pair[0]);
  await clickCard(page, pair[1]);
  await clickCard(page, other);
  const before = await game(page);

  const { width, height } = page.viewportSize()!;
  const density = Math.min(await page.evaluate(() => devicePixelRatio), 2);
  const canvasPixels = () =>
    canvas(page).evaluate((element: HTMLCanvasElement) => [element.width, element.height]);
  expect(await canvasPixels()).toEqual([width * density, height * density]);

  const portrait = { width: Math.min(width, height), height: Math.max(width, height) };
  await page.setViewportSize(portrait);
  await expect.poll(() => canvas(page).boundingBox()).toEqual({ x: 0, y: 0, ...portrait });
  expect(await canvasPixels()).toEqual([portrait.width * density, portrait.height * density]);

  await expect.poll(async () => (await game(page)).columns).toBe(3);
  const after = await game(page);
  const content = ({ cards }: typeof after) => cards.map(({ noteId, state }) => [noteId, state]);
  expect(content(after)).toEqual(content(before));

  // Only works if the taps follow the new positions.
  const twin = after.cards.findIndex(
    ({ noteId }, index) => noteId === after.cards[other].noteId && index !== other,
  );
  await clickCard(page, twin);
  await expect.poll(async () => (await game(page)).cards[twin].state).toBe('found');

  for (const name of ['Accueil', 'Couper le son']) {
    const button = page.getByRole('button', { name });
    await expect(button).toBeInViewport({ ratio: 1 });
    const box = (await button.boundingBox())!;
    const highestCard = Math.min(...after.cards.map(({ y }) => y)) - after.size / 2;
    expect(box.y + box.height).toBeLessThan(highestCard);
  }
});

test('every button is at least 64 px wide and high', async ({ page }) => {
  await openGame(page);
  await finishGame(page);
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
  await page.getByRole('button', { name: 'Couper le son' }).click();
  await typeCard(page, 1);
  await expect.poll(async () => (await game(page)).cards[1].state).toBe('shown');

  await page.getByRole('button', { name: 'Accueil' }).click();
  await startLevel(page);
  await expect(page.getByRole('button', { name: 'Remettre le son' })).toBeVisible();

  // Also after closing and reopening the app.
  await openGame(page);
  await expect(page.getByRole('button', { name: 'Remettre le son' })).toBeVisible();
});

test('a failed download can be retried', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await choosePlayer(page);
  await gameTile(page).click();
  await modeLink(page).click();
  await page.route('**/*.js', (route) => route.abort());
  await page.getByRole('link', { name: 'Facile' }).click();
  const retry = page.getByRole('button', { name: 'Réessayer' });
  await expect(retry).toBeVisible();
  await expect(page.getByRole('button', { name: 'Accueil' })).toBeVisible();

  await page.unroute('**/*.js');
  await retry.click();
  await waitForCards(page);
});
