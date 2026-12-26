import { Page, expect } from '@playwright/test';
import { Level, choosePlayer, gameTile, modeLink } from './helpers';

/** What the melody mode publishes for tests. Positions are in CSS pixels. */
export interface MelodyState {
  isAnswering: boolean;
  sequence: number[];
  errors: number;
  columns: number;
  size: number;
  focused: number | 'ear' | null;
  ear: { x: number; y: number; size: number };
  keys: { x: number; y: number; noteId: string; isLit: boolean; growth: number }[];
}

export type Press = (page: Page, index: number) => Promise<void>;

export const readMelody = (page: Page) =>
  page.evaluate(() => {
    const { gameCenterTest } = window as unknown as {
      gameCenterTest: { readState?: () => MelodyState };
    };
    return gameCenterTest.readState?.() ?? null;
  });
export const melody = async (page: Page) => (await readMelody(page))!;

/** Moment at which each note started, in milliseconds. */
export const noteTimes = (page: Page) =>
  page.evaluate(() => (window as unknown as { noteTimes: number[] }).noteTimes);

export const clickKey: Press = async (page, index) => {
  const { x, y } = (await melody(page)).keys[index];
  await page.mouse.click(x, y);
};
export const touchKey: Press = async (page, index) => {
  const { x, y } = (await melody(page)).keys[index];
  await page.touchscreen.tap(x, y);
};
export const clickEar = async (page: Page) => {
  const { x, y } = (await melody(page)).ear;
  await page.mouse.click(x, y);
};
export const typeKey: Press = async (page, index) => {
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

export async function openMelody(page: Page, level: Level = 'Facile'): Promise<void> {
  await page.goto('/');
  await choosePlayer(page);
  await gameTile(page).click();
  await modeLink(page, 'La mélodie').click();
  await page.getByRole('link', { name: level }).click();
  await expect.poll(async () => (await readMelody(page))?.isAnswering).toBe(false);
}

export const waitForTurn = (page: Page) =>
  expect
    .poll(async () => (await melody(page)).isAnswering, { timeout: 12_000, intervals: [50] })
    .toBe(true);

/** Waits for the player's turn, then reproduces the sequence. */
export async function reproduce(page: Page, press: Press = clickKey): Promise<number[]> {
  await waitForTurn(page);
  const { sequence } = await melody(page);
  for (const index of sequence) {
    await press(page, index);
  }
  return sequence;
}

export async function makeError(page: Page): Promise<void> {
  await waitForTurn(page);
  const { sequence, keys } = await melody(page);
  await clickKey(page, (sequence[0] + 1) % keys.length);
}
