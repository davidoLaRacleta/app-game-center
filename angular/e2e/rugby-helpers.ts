import { Page, expect } from '@playwright/test';
import { Level, choosePlayer } from './helpers';

export type RugbyMode = 'Les couloirs' | 'Course libre';

interface ChooseState {
  screen: 'choose';
  focused: number | null;
  foods: { x: number; y: number; size: number; id: string }[];
}

/** What the run publishes for tests. Positions are in CSS pixels, `eta` is a time. */
export interface RunState {
  screen: 'run';
  team: string;
  phase: 'running' | 'tackled' | 'try' | 'won';
  tries: number;
  tackles: number;
  carrier: number;
  mustPass: boolean;
  traveledMs: number;
  field: { left: number; width: number };
  size: number;
  runners: { food: string; x: number; y: number; isLying: boolean }[];
  defenders: { x: number; eta: number; isBig: boolean }[];
}

interface TestWindow {
  gameCenterTest: { readState?: () => ChooseState | RunState; advance?: (ms: number) => void };
}

export const rugbyTile = (page: Page) => page.getByRole('link', { name: 'Rugby rigolo' });

const read = (page: Page) =>
  page.evaluate(() => (window as unknown as TestWindow).gameCenterTest.readState?.());

export async function run(page: Page): Promise<RunState> {
  const state = await read(page);
  expect(state?.screen).toBe('run');
  return state as RunState;
}

export async function choices(page: Page): Promise<ChooseState> {
  await expect.poll(async () => (await read(page))?.screen).toBe('choose');
  return (await read(page)) as ChooseState;
}

export async function openRugby(page: Page, mode: RugbyMode, level: Level): Promise<void> {
  await page.goto('/');
  await choosePlayer(page);
  await rugbyTile(page).click();
  await page.getByRole('link', { name: mode }).click();
  await page.getByRole('link', { name: level }).click();
  await choices(page);
}

export async function waitForRun(page: Page): Promise<void> {
  await expect.poll(async () => (await read(page))?.screen).toBe('run');
}

/** Waits for the end of a joke. It is slow without a graphics card: long frames are shortened. */
export async function waitForRunning(page: Page): Promise<void> {
  await expect.poll(async () => (await run(page)).phase, { timeout: 15_000 }).toBe('running');
}

/** Opens the game and starts the run with the sausage. */
export async function startRun(page: Page, mode: RugbyMode, level: Level): Promise<void> {
  await openRugby(page, mode, level);
  const { x, y } = (await choices(page)).foods[0];
  await page.mouse.click(x, y);
  await waitForRun(page);
}

type Goal = 'tackled' | 'running' | 'mustPass' | 'try' | 'won';

/**
 * Plays without waiting until something happens. With `isDodging`, uses the arrows and the
 * pass like a player who never makes a mistake.
 */
export async function playUntil(page: Page, goal: Goal, isDodging = false): Promise<RunState> {
  const state = await page.evaluate(
    ([goal, isDodging]) => {
      const { gameCenterTest } = window as unknown as TestWindow;
      const readRun = () => gameCenterTest.readState!() as RunState;
      const canvas = document.querySelector('canvas')!;
      const send = (type: string, key: string) =>
        canvas.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
      const isDone = (state: RunState) =>
        goal === 'mustPass' ? state.phase === 'running' && state.mustPass : state.phase === goal;

      for (let i = 0; i < 40_000; i++) {
        const state = readRun();
        if (isDone(state)) {
          return state;
        }
        if (isDodging && state.phase === 'running' && i % 40 === 0) {
          const { field, runners, carrier, defenders, mustPass } = state;
          const next = defenders.filter(({ eta, isBig }) => eta > -80 && !isBig);
          const first = Math.min(...next.map(({ eta }) => eta));
          const wave = next.filter(({ eta }) => eta === first);
          const lane = (x: number) => Math.floor(((x - field.left) / field.width) * 3);
          const from = lane(runners[carrier].x);
          // Blocked now, or by a defender that is changing lane.
          const isFree = (target: number) =>
            wave.every(
              ({ x }) =>
                Math.abs(x - field.left - (field.width * (target + 0.5)) / 3) > field.width * 0.16,
            );
          const [to] = [0, 1, 2]
            .filter(isFree)
            .sort((a, b) => Math.abs(a - from) - Math.abs(b - from));
          if (mustPass) {
            send('keydown', 'Enter');
          } else if (to !== undefined && to !== from) {
            const key = to > from ? 'ArrowRight' : 'ArrowLeft';
            send('keydown', key);
            send('keyup', key);
          }
        }
        gameCenterTest.advance!(10);
      }
      return undefined;
    },
    [goal, isDodging] as const,
  );
  expect(state, `never reached: ${goal}`).toBeDefined();
  return state!;
}

/** Advances the game without waiting. */
export const advance = (page: Page, ms: number) =>
  page.evaluate((ms) => (window as unknown as TestWindow).gameCenterTest.advance!(ms), ms);

/** Position across the field of the runner who has the ball, from 0 to 1. */
export async function ballPosition(page: Page): Promise<number> {
  const { field, runners, carrier } = await run(page);
  return (runners[carrier].x - field.left) / field.width;
}

/** A place on the screen, below the runners. */
export async function place(page: Page, position: number): Promise<{ x: number; y: number }> {
  const { field, runners, size } = await run(page);
  return { x: field.left + position * field.width, y: runners[0].y + size };
}
