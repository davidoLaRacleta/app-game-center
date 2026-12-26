import { Page, expect, test } from '@playwright/test';
import {
  Level,
  choosePlayer,
  enableTestAccess,
  endScreen,
  gameTile,
  modeLink,
  savePlayers,
} from './helpers';

/** What the melody mode publishes for tests. Positions are in CSS pixels. */
interface MelodyState {
  isAnswering: boolean;
  sequence: number[];
  errors: number;
  columns: number;
  size: number;
  focused: number | 'ear' | null;
  ear: { x: number; y: number; size: number };
  keys: { x: number; y: number; noteId: string; isLit: boolean; growth: number }[];
}

type Press = (page: Page, index: number) => Promise<void>;

const readMelody = (page: Page) =>
  page.evaluate(() => {
    const { gameCenterTest } = window as unknown as {
      gameCenterTest: { readState?: () => MelodyState };
    };
    return gameCenterTest.readState?.() ?? null;
  });
const melody = async (page: Page) => (await readMelody(page))!;

/** Moment at which each note started, in milliseconds. */
const noteTimes = (page: Page) =>
  page.evaluate(() => (window as unknown as { noteTimes: number[] }).noteTimes);

const clickKey: Press = async (page, index) => {
  const { x, y } = (await melody(page)).keys[index];
  await page.mouse.click(x, y);
};
const touchKey: Press = async (page, index) => {
  const { x, y } = (await melody(page)).keys[index];
  await page.touchscreen.tap(x, y);
};
const clickEar = async (page: Page) => {
  const { x, y } = (await melody(page)).ear;
  await page.mouse.click(x, y);
};
const typeKey: Press = async (page, index) => {
  if ((await melody(page)).focused === null) {
    await page.keyboard.press('ArrowRight');
  }
  const { columns, focused } = await melody(page);
  const from = focused as number;
  const rows = Math.floor(index / columns) - Math.floor(from / columns);
  const steps = (index % columns) - (from % columns);
  for (let i = 0; i < Math.abs(rows); i++) {
    await page.keyboard.press(rows > 0 ? 'ArrowDown' : 'ArrowUp');
  }
  for (let i = 0; i < Math.abs(steps); i++) {
    await page.keyboard.press(steps > 0 ? 'ArrowRight' : 'ArrowLeft');
  }
  expect((await melody(page)).focused).toBe(index);
  await page.keyboard.press('Space');
};

async function openMelody(page: Page, level: Level = 'Facile'): Promise<void> {
  await page.goto('/');
  await choosePlayer(page);
  await gameTile(page).click();
  await modeLink(page, 'La mélodie').click();
  await page.getByRole('link', { name: level }).click();
  await expect.poll(async () => (await readMelody(page))?.isAnswering).toBe(false);
}

const waitForTurn = (page: Page) =>
  expect
    .poll(async () => (await melody(page)).isAnswering, { timeout: 12_000, intervals: [50] })
    .toBe(true);

/** Waits for the player's turn, then reproduces the sequence. */
async function reproduce(page: Page, press: Press = clickKey): Promise<number[]> {
  await waitForTurn(page);
  const { sequence } = await melody(page);
  for (const index of sequence) {
    await press(page, index);
  }
  return sequence;
}

async function makeError(page: Page): Promise<void> {
  await waitForTurn(page);
  const { sequence, keys } = await melody(page);
  await clickKey(page, (sequence[0] + 1) % keys.length);
}

test.beforeEach(async ({ page }) => {
  await savePlayers(page);
  await enableTestAccess(page);
  await page.addInitScript(() => {
    const times: number[] = [];
    Object.assign(window, { noteTimes: times });
    const createOscillator = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      times.push(performance.now());
      return createOscillator.call(this);
    };
  });
});

for (const [name, press] of Object.entries({ mouse: clickKey, keyboard: typeKey })) {
  test(`a perfect melody with the ${name}, saved for this mode only`, async ({ page }) => {
    test.slow();
    await openMelody(page);
    let previous: number[] = [];
    for (let length = 2; length <= 5; length++) {
      const sequence = await reproduce(page, press);
      expect(sequence).toHaveLength(length);
      expect(sequence.slice(0, previous.length)).toEqual(previous);
      previous = sequence;
    }
    await expect(endScreen(page)).toBeVisible();
    await expect(page.getByRole('img', { name: '3 étoiles sur 3' })).toBeVisible();

    const stars = async (mode: 'Les paires' | 'La mélodie') => {
      await gameTile(page).click();
      await modeLink(page, mode).click();
      const row = page.getByRole('link', { name: 'Facile' }).getByRole('img');
      await expect(row).toBeVisible();
      const label = await row.getAttribute('aria-label');
      await page.getByRole('link', { name: 'Accueil' }).click();
      return label;
    };
    await page.getByRole('dialog').getByRole('button', { name: 'Accueil' }).click();
    await expect(gameTile(page).getByRole('img')).toHaveAccessibleName('3 étoiles');
    expect(await stars('La mélodie')).toBe('3 étoiles sur 3');
    expect(await stars('Les paires')).toBe('0 étoile sur 3');
  });
}

for (const [level, noteIds] of [
  ['Moyen', ['c4', 'd4', 'e4', 'g4', 'a4', 'c5']],
  ['Difficile', ['c4', 'd4', 'e4', 'f4', 'g4', 'a4', 'b4', 'c5']],
] as [Level, string[]][]) {
  test(`the first melodies in ${level}`, async ({ page }) => {
    await openMelody(page, level);
    expect((await melody(page)).keys.map(({ noteId }) => noteId)).toEqual(noteIds);
    const first = await reproduce(page);
    expect(first).toHaveLength(3);
    const second = await reproduce(page);
    expect(second).toHaveLength(4);
    expect(second.slice(0, 3)).toEqual(first);
  });
}

test('an error plays the same melody again, slower', async ({ page }) => {
  await openMelody(page, 'Moyen');
  await waitForTurn(page);
  const { sequence } = await melody(page);
  expect(await noteTimes(page)).toHaveLength(3);
  await makeError(page);
  expect((await melody(page)).isAnswering).toBe(false);
  await waitForTurn(page);

  const after = await melody(page);
  expect(after.sequence).toEqual(sequence);
  expect(after.errors).toBe(1);
  // Three notes, the wrong key, then the same three notes.
  const times = await noteTimes(page);
  expect(times).toHaveLength(7);
  expect(times[6] - times[4]).toBeGreaterThan((times[2] - times[0]) * 1.25);
});

test('the keys and the ear do not react while the melody is played', async ({ page }) => {
  await openMelody(page);
  const { keys, sequence } = await melody(page);
  for (let index = 0; index < keys.length; index++) {
    await clickKey(page, index);
  }
  await clickEar(page);
  await waitForTurn(page);
  expect((await melody(page)).errors).toBe(0);
  expect((await melody(page)).sequence).toEqual(sequence);
  expect(await noteTimes(page)).toHaveLength(2);
});

test('the ear plays the melody again, without counting an error', async ({ page }) => {
  await openMelody(page);
  await waitForTurn(page);
  const { sequence } = await melody(page);
  await clickKey(page, sequence[0]);
  await clickEar(page);
  expect((await melody(page)).isAnswering).toBe(false);
  await waitForTurn(page);
  expect(await noteTimes(page)).toHaveLength(5);

  // With the keyboard: the ear is above the first row.
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  expect((await melody(page)).focused).toBe('ear');
  await page.keyboard.press('Enter');
  expect((await melody(page)).isAnswering).toBe(false);
  await waitForTurn(page);
  await page.keyboard.press('ArrowDown');
  expect((await melody(page)).focused).toBe(0);

  expect((await melody(page)).errors).toBe(0);
  expect(await reproduce(page)).toEqual(sequence);
  await expect.poll(async () => (await melody(page)).sequence.length).toBe(3);
});

test('the stars depend on the number of errors, with touch', async ({ page }) => {
  test.slow();
  await openMelody(page);
  await makeError(page);
  await makeError(page);
  for (let round = 0; round < 4; round++) {
    await reproduce(page, touchKey);
  }
  await expect(page.getByRole('img', { name: '2 étoiles sur 3' })).toBeVisible();
});

test('rotating or hiding the page keeps the melody going', async ({ page }) => {
  await openMelody(page, 'Difficile');
  await expect.poll(async () => (await noteTimes(page)).length, { intervals: [30] }).toBe(1);
  const setHidden = (hidden: boolean) =>
    page.evaluate((value) => {
      Object.defineProperty(document, 'hidden', { value, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  await setHidden(true);
  const heard = (await noteTimes(page)).length;
  await page.waitForTimeout(1500);
  expect(await noteTimes(page)).toHaveLength(heard);
  await setHidden(false);

  const before = await melody(page);
  const { width, height } = page.viewportSize()!;
  const portrait = { width: Math.min(width, height), height: Math.max(width, height) };
  await page.setViewportSize(portrait);
  await expect.poll(async () => (await melody(page)).columns).toBe(2);
  await waitForTurn(page);
  const after = await melody(page);
  expect(after.sequence).toEqual(before.sequence);
  expect(after.keys.map(({ noteId }) => noteId)).toEqual(before.keys.map(({ noteId }) => noteId));
  expect(await noteTimes(page)).toHaveLength(3);

  // Neither the common buttons nor the keys cover the ear.
  const { ear, keys, size } = after;
  expect(ear.size).toBeGreaterThanOrEqual(64);
  expect(ear.y + ear.size / 2).toBeLessThan(keys[0].y - size / 2);
  const home = (await page.getByRole('button', { name: 'Accueil' }).boundingBox())!;
  const sound = (await page.getByRole('button', { name: 'Couper le son' }).boundingBox())!;
  expect(home.x + home.width).toBeLessThan(ear.x - ear.size / 2);
  expect(sound.x).toBeGreaterThan(ear.x + ear.size / 2);

  // Only works if the taps follow the new positions.
  await reproduce(page);
  await expect.poll(async () => (await melody(page)).sequence.length).toBe(4);
});

test('leaving during the melody stops it', async ({ page }) => {
  await openMelody(page);
  await expect.poll(async () => (await noteTimes(page)).length, { intervals: [30] }).toBe(1);
  await page.getByRole('button', { name: 'Accueil' }).click();
  await expect(gameTile(page)).toBeVisible();
  const heard = (await noteTimes(page)).length;
  await page.waitForTimeout(1000);
  expect(await noteTimes(page)).toHaveLength(heard);
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`keys light up with the motion preference "${reducedMotion}"`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await openMelody(page);
    await waitForTurn(page);
    const { sequence } = await melody(page);
    // Looks at every frame while the first key is pressed.
    const largest = page.evaluate(async (index) => {
      const { gameCenterTest } = window as unknown as {
        gameCenterTest: { readState: () => MelodyState };
      };
      let growth = 0;
      const end = performance.now() + 1500;
      while (performance.now() < end) {
        const key = gameCenterTest.readState().keys[index];
        growth = Math.max(growth, key.isLit ? key.growth : 0);
        await new Promise(requestAnimationFrame);
      }
      return growth;
    }, sequence[0]);
    await clickKey(page, sequence[0]);
    if (reducedMotion === 'reduce') {
      expect(await largest).toBe(1);
    } else {
      expect(await largest).toBeGreaterThan(1.03);
    }
  });
}
