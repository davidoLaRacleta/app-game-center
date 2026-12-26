import { expect, test } from '@playwright/test';
import { enableTestAccess, endScreen, savePlayers } from './helpers';
import {
  RugbyMode,
  advance,
  ballPosition,
  choices,
  openRugby,
  place,
  playUntil,
  rugbyTile,
  run,
  startRun,
  waitForRun,
  waitForRunning,
} from './rugby-helpers';

const MODES: RugbyMode[] = ['Les couloirs', 'Course libre'];

test.beforeEach(async ({ page }) => {
  await savePlayers(page);
  await enableTestAccess(page);
});

test('the player chooses who runs, with the mouse, touch or the keyboard', async ({ page }) => {
  await openRugby(page, 'Les couloirs', 'Moyen');
  const { foods } = await choices(page);
  expect(foods.map(({ id }) => id)).toEqual(['sausage', 'broccoli', 'egg']);
  expect(foods[0].size).toBeGreaterThanOrEqual(64);
  await page.mouse.click(foods[1].x, foods[1].y);
  await waitForRun(page);
  expect((await run(page)).runners.map(({ food }) => food)).toEqual(['broccoli', 'egg']);

  await openRugby(page, 'Les couloirs', 'Facile');
  await page.touchscreen.tap(foods[2].x, foods[2].y);
  await waitForRun(page);
  expect((await run(page)).runners.map(({ food }) => food)).toEqual(['egg']);

  await openRugby(page, 'Les couloirs', 'Facile');
  // The first arrow only shows the frame.
  await page.keyboard.press('ArrowRight');
  expect((await choices(page)).focused).toBe(0);
  await page.keyboard.press('ArrowRight');
  expect((await choices(page)).focused).toBe(1);
  await page.keyboard.press('Enter');
  await waitForRun(page);
  expect((await run(page)).runners[0].food).toBe('broccoli');
});

test('lanes: the runner goes to the lane that is touched', async ({ page }) => {
  await startRun(page, 'Les couloirs', 'Facile');
  const right = await place(page, 0.95);
  await page.mouse.click(right.x, right.y);
  await expect.poll(() => ballPosition(page)).toBeCloseTo(5 / 6);
  const left = await place(page, 0.05);
  await page.touchscreen.tap(left.x, left.y);
  await expect.poll(() => ballPosition(page)).toBeCloseTo(1 / 6);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => ballPosition(page)).toBeCloseTo(1 / 2);
});

test('free run: the runner follows the pointer, then goes straight on', async ({ page }) => {
  await startRun(page, 'Course libre', 'Facile');
  const from = await place(page, 0.4);
  const to = await place(page, 0.25);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await expect.poll(() => ballPosition(page)).toBeCloseTo(0.4);
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await expect.poll(() => ballPosition(page)).toBeCloseTo(0.25);
  await page.mouse.up();
  await page.mouse.move(from.x, from.y);
  await page.waitForTimeout(200);
  expect(await ballPosition(page)).toBeCloseTo(0.25);
});

test('free run: an arrow that is held moves the runner until it is released', async ({ page }) => {
  await startRun(page, 'Course libre', 'Facile');
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => ballPosition(page)).toBeGreaterThan(0.7);
  await page.keyboard.up('ArrowRight');
  await page.waitForTimeout(150);
  const stopped = await ballPosition(page);
  await page.waitForTimeout(200);
  expect(await ballPosition(page)).toBeCloseTo(stopped);
});

for (const mode of MODES) {
  test(`a pass gives the ball and the lead: ${mode}`, async ({ page }) => {
    await startRun(page, mode, 'Moyen');
    const before = await run(page);
    await page.mouse.click(before.runners[1].x, before.runners[1].y);
    expect((await run(page)).carrier).toBe(1);
    const middle = await place(page, 0.5);
    await page.mouse.click(middle.x, middle.y);
    await expect.poll(() => ballPosition(page)).toBeCloseTo(0.5);
    expect((await run(page)).carrier).toBe(1);

    await page.keyboard.press('Space');
    expect((await run(page)).carrier).toBe(0);

    const friend = (await run(page)).runners[1];
    await page.touchscreen.tap(friend.x, friend.y);
    expect((await run(page)).carrier).toBe(1);
  });

  test(`a tackle costs nothing, then the run goes on: ${mode}`, async ({ page }) => {
    await startRun(page, mode, 'Facile');
    const tackled = await playUntil(page, 'tackled');
    expect(tackled.tackles).toBe(1);
    // In real time: the joke ends by itself.
    await waitForRunning(page);
    const after = await run(page);
    expect(after.tries).toBe(tackled.tries);
    expect(after.defenders.every(({ eta }) => eta > 300)).toBe(true);
  });
}

test('a whole play without a tackle gives 3 stars, saved for this mode only', async ({ page }) => {
  await startRun(page, 'Les couloirs', 'Moyen');
  await playUntil(page, 'try', true);
  expect((await run(page)).tries).toBe(1);
  await expect(endScreen(page)).toBeHidden();
  expect(await playUntil(page, 'won', true)).toMatchObject({ tries: 5, tackles: 0 });
  await expect(endScreen(page)).toBeVisible();
  await expect(page.getByRole('img', { name: '3 étoiles sur 3' })).toBeVisible();

  await page.getByRole('dialog').getByRole('button', { name: 'Accueil' }).click();
  await expect(rugbyTile(page).getByRole('img')).toHaveAccessibleName('3 étoiles');
  await rugbyTile(page).click();
  await page.getByRole('link', { name: 'Course libre' }).click();
  await expect(page.getByRole('link', { name: 'Moyen' }).getByRole('img')).toHaveAccessibleName(
    '0 étoile sur 3',
  );
});

test('many tackles still give 1 star, and the game can be played again', async ({ page }) => {
  await startRun(page, 'Course libre', 'Difficile');
  const { tackles } = await playUntil(page, 'won');
  expect(tackles).toBeGreaterThan(12);
  await expect(page.getByRole('img', { name: '1 étoile sur 3' })).toBeVisible();
  await page.getByRole('button', { name: 'Rejouer' }).click();
  await expect(endScreen(page)).toBeHidden();
  expect((await choices(page)).foods).toHaveLength(3);
});

test('rotating keeps the run going, with everything on the screen', async ({ page }) => {
  await startRun(page, 'Les couloirs', 'Moyen');
  const { width, height } = page.viewportSize()!;
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => ballPosition(page)).toBeCloseTo(1 / 6);
  const before = await run(page);
  for (const viewport of [
    { width: Math.min(width, height), height: Math.max(width, height) },
    { width: 375, height: 667 },
  ]) {
    await page.setViewportSize(viewport);
    await expect.poll(async () => (await run(page)).field.width).toBeLessThan(viewport.width);
    await expect
      .poll(async () => {
        const { field } = await run(page);
        return Math.round(field.left * 2 + field.width);
      })
      .toBe(viewport.width);
    const { field, size, runners, tries, traveledMs } = await run(page);
    expect(tries).toBe(before.tries);
    expect(traveledMs).toBeGreaterThanOrEqual(before.traveledMs);
    expect(field.width / 3).toBeGreaterThanOrEqual(64);
    expect(size).toBeGreaterThanOrEqual(64);
    expect(field.left).toBeGreaterThan(0);
    expect(runners[0].y + size / 2).toBeLessThan(viewport.height);
  }
  // Only works if the touches follow the new positions.
  const right = await place(page, 0.95);
  await page.touchscreen.tap(right.x, right.y);
  await expect.poll(() => ballPosition(page)).toBeCloseTo(5 / 6);
});

test('hiding the page stops the run', async ({ page }) => {
  await startRun(page, 'Course libre', 'Facile');
  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await setHidden(true);
  const { traveledMs } = await run(page);
  await page.waitForTimeout(700);
  expect((await run(page)).traveledMs).toBe(traveledMs);
  await setHidden(false);
  await expect.poll(async () => (await run(page)).traveledMs).toBeGreaterThan(traveledMs);
  // The time spent away is not caught up.
  expect((await run(page)).traveledMs - traveledMs).toBeLessThan(700);
});

test('leaving during a joke stops everything', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', ({ message }) => errors.push(message));
  await page.addInitScript(() => {
    const counter = { sounds: 0 };
    Object.assign(window, { counter });
    const createOscillator = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      counter.sounds++;
      return createOscillator.call(this);
    };
  });
  await startRun(page, 'Les couloirs', 'Facile');
  await playUntil(page, 'tackled');
  await page.getByRole('button', { name: 'Accueil' }).click();
  await expect(rugbyTile(page)).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  const sounds = () =>
    page.evaluate(() => (window as unknown as { counter: { sounds: number } }).counter.sounds);
  const heard = await sounds();
  expect(heard).toBeGreaterThan(0);
  await page.waitForTimeout(1200);
  expect(await sounds()).toBe(heard);
  expect(errors).toEqual([]);
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`a tackle with the motion preference "${reducedMotion}"`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await startRun(page, 'Les couloirs', 'Facile');
    await playUntil(page, 'tackled');
    await advance(page, 20);
    expect((await run(page)).runners[0].isLying).toBe(reducedMotion === 'reduce');
    await waitForRunning(page);
    await expect.poll(async () => (await run(page)).runners[0].isLying).toBe(false);
  });
}
