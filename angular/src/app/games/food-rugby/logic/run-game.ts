import type { Difficulty } from '../../../core/game.model';
import { Random, shuffle } from '../../shared/random';
import { LEVELS, Level } from './levels';

export type RugbyMode = 'lanes' | 'free';

/**
 * - running: the player leads;
 * - tackled: the field stands still during the joke;
 * - try: the field stands still during the celebration;
 * - won: end of the play.
 */
export type Phase = 'running' | 'tackled' | 'try' | 'won';
export type RunEvent = 'tackled' | 'try' | 'won';

export interface Defender {
  readonly id: number;
  /** Across the field, from 0 to 1. */
  readonly x: number;
  /** Time before it reaches the line of the runners, in milliseconds. Negative once passed. */
  readonly eta: number;
  readonly isBig: boolean;
}

interface MovingDefender extends Defender {
  x: number;
  eta: number;
  /** Where a defender that changes lane ends up. */
  switchTo?: number;
  /** Runner followed by a big defender, the only one it can tackle. */
  target?: number;
}

interface Runner {
  x: number;
  goal: number;
}

export const TRIES_TO_WIN = 5;
const LANE_CENTERS = [1 / 6, 1 / 2, 5 / 6];
/** The body of a runner stays inside the field. */
const EDGE = 0.08;
/** Field widths per second. */
const RUNNER_SPEED = 1.8;
const BIG_SPEED = 1;
const SWITCH_SPEED = 0.95;
const SWITCH_ETA_MS = 1200;
/** Then defenders stop drifting: a way that closes can still be left for another one. */
const DRIFT_UNTIL_MS = 900;

/** Closer than this across the field, and during this time around the line, it is a tackle. */
const TACKLE_DISTANCE = 0.12;
const TACKLE_FROM_MS = 100;
const TACKLE_UNTIL_MS = -80;

const TACKLED_MS = 1800;
const CELEBRATION_MS = 2200;
/** After a tackle, no defender is closer than this and the runner is safe for a while. */
export const CLEARED_MS = 700;
const SAFE_MS = 800;
const FIRST_WAVE_DELAY_MS = 400;
const FORGET_ETA_MS = -900;
/** Chance that a wave aims at the player, so that most waves ask for a move. */
const AIM = 0.7;
const FRIEND_DISTANCE = 0.34;
/** Long frames are cut into short steps: the result is the same on a slow device. */
const STEP_MS = 10;

const speed = (perSecond: number, ms: number) => (perSecond * ms) / 1000;
const clampToField = (x: number) => Math.min(Math.max(x, EDGE), 1 - EDGE);

function moveTowards(from: number, to: number, distance: number): number {
  return Math.abs(to - from) <= distance ? to : from + Math.sign(to - from) * distance;
}

/** Rules of the attack: run, dodge, pass and score. Both modes only differ by the steering. */
export class RunGame {
  private readonly level: Level;
  private currentPhase: Phase = 'running';
  private phaseLeft = 0;
  private triesCount = 0;
  private tacklesCount = 0;
  private runners: Runner[];
  private carrierIndex = 0;
  private group: MovingDefender[] = [];
  private nextId = 1;
  private wavesDone = 0;
  private nextWaveEta = 0;
  private lineEta = 0;
  private safeLeft = 0;
  private traveled = 0;
  private runStart = 0;
  private leftover = 0;

  constructor(
    readonly mode: RugbyMode,
    difficulty: Difficulty,
    private readonly random: Random,
  ) {
    this.level = LEVELS[difficulty];
    this.runners = [{ x: 0.5, goal: 0.5 }];
    if (this.level.bigEvery > 0) {
      const x = mode === 'lanes' ? LANE_CENTERS[2] : 0.5 + FRIEND_DISTANCE;
      this.runners.push({ x, goal: x });
    }
    this.startRun();
  }

  get phase(): Phase {
    return this.currentPhase;
  }

  get tries(): number {
    return this.triesCount;
  }

  get tackles(): number {
    return this.tacklesCount;
  }

  /** Positions of the runners. The second one only exists from the medium level. */
  get positions(): readonly number[] {
    return this.runners.map(({ x }) => x);
  }

  /** Index of the runner who has the ball. */
  get carrier(): number {
    return this.carrierIndex;
  }

  get defenders(): readonly Defender[] {
    return this.group;
  }

  /** Time before the try line, in milliseconds. */
  get tryEta(): number {
    return this.lineEta;
  }

  get visibleMs(): number {
    return this.level.visibleMs;
  }

  /** Running time since the start: makes the field scroll. */
  get traveledMs(): number {
    return this.traveled;
  }

  /** Running time since the previous try line, or since the start. */
  get sinceLineMs(): number {
    return this.traveled - this.runStart;
  }

  /** How much of the joke or of the celebration is done, from 0 to 1. */
  get phaseProgress(): number {
    const total = this.currentPhase === 'tackled' ? TACKLED_MS : CELEBRATION_MS;
    return this.currentPhase === 'running' ? 0 : Math.min(1 - this.phaseLeft / total, 1);
  }

  /**
   * A big defender follows the runner who has the ball: it is time to pass. Not said while
   * others are still to be dodged before it, as the friend could be right in front of them.
   */
  get mustPass(): boolean {
    const next = this.group.find(({ eta }) => eta > TACKLE_UNTIL_MS);
    return next?.target === this.carrierIndex;
  }

  /** Leads the runner to a place, or to the lane that contains it. */
  steer(x: number): void {
    if (this.currentPhase !== 'running') {
      return;
    }
    if (this.mode === 'free') {
      this.runners[this.carrierIndex].goal = clampToField(x);
    } else {
      this.goToLane(Math.floor(Math.min(Math.max(x, 0), 0.999) * 3));
    }
  }

  /** For the arrows: next lane, or a direction to hold in the free mode. */
  steerBy(direction: -1 | 1): void {
    const { goal, x } = this.runners[this.carrierIndex];
    this.steer(this.mode === 'lanes' ? goal + direction / 3 : x + direction * 0.06);
  }

  /** Gives the ball, and the lead, to the friend. Returns false if nobody can receive it. */
  pass(): boolean {
    if (this.currentPhase !== 'running' || this.runners.length < 2) {
      return false;
    }
    this.carrierIndex = 1 - this.carrierIndex;
    const carrier = this.runners[this.carrierIndex];
    if (this.mode === 'free') {
      carrier.goal = carrier.x;
    }
    return true;
  }

  /** Moves everything forward, and tells what happened. */
  update(ms: number): RunEvent[] {
    const events: RunEvent[] = [];
    this.leftover += ms;
    while (this.leftover >= STEP_MS) {
      this.leftover -= STEP_MS;
      const event = this.currentPhase === 'running' ? this.run() : this.wait();
      if (event) {
        events.push(event);
      }
    }
    return events;
  }

  private startRun(): void {
    this.currentPhase = 'running';
    const { visibleMs, waves, intervalMs } = this.level;
    this.runStart = this.traveled;
    this.group = [];
    this.wavesDone = 0;
    this.nextWaveEta = visibleMs + FIRST_WAVE_DELAY_MS;
    this.lineEta = this.nextWaveEta + waves * intervalMs;
  }

  private wait(): RunEvent | undefined {
    if (this.currentPhase === 'won') {
      return undefined;
    }
    this.phaseLeft -= STEP_MS;
    if (this.phaseLeft > 0) {
      return undefined;
    }
    if (this.currentPhase === 'tackled') {
      this.group = this.group.filter(({ eta }) => eta > CLEARED_MS);
      this.safeLeft = SAFE_MS;
      this.currentPhase = 'running';
      return undefined;
    }
    if (this.triesCount === TRIES_TO_WIN) {
      this.currentPhase = 'won';
      return 'won';
    }
    this.startRun();
    return undefined;
  }

  private run(): RunEvent | undefined {
    this.traveled += STEP_MS;
    this.safeLeft -= STEP_MS;
    this.lineEta -= STEP_MS;
    this.nextWaveEta -= STEP_MS;
    this.moveRunners();
    if (this.wavesDone < this.level.waves && this.nextWaveEta <= this.level.visibleMs) {
      this.addWave();
    }
    this.moveDefenders();

    if (this.lineEta <= 0) {
      this.triesCount++;
      this.group = [];
      this.currentPhase = 'try';
      this.phaseLeft = CELEBRATION_MS;
      return 'try';
    }
    if (this.safeLeft <= 0 && this.group.some((defender) => this.isTackling(defender))) {
      this.tacklesCount++;
      this.currentPhase = 'tackled';
      this.phaseLeft = TACKLED_MS;
      return 'tackled';
    }
    return undefined;
  }

  private moveRunners(): void {
    const friend = this.runners[1 - this.carrierIndex];
    if (this.mode === 'free' && friend) {
      const { x } = this.runners[this.carrierIndex];
      const side = friend.goal < x ? -1 : 1;
      const sameSide = x + side * FRIEND_DISTANCE;
      // Changes side only when there is no room left on this one.
      friend.goal = clampToField(sameSide) === sameSide ? sameSide : x - side * FRIEND_DISTANCE;
    }
    for (const runner of this.runners) {
      runner.x = moveTowards(runner.x, runner.goal, speed(RUNNER_SPEED, STEP_MS));
    }
  }

  private goToLane(lane: number): void {
    const carrier = this.runners[this.carrierIndex];
    const friend = this.runners[1 - this.carrierIndex];
    const goal = LANE_CENTERS[lane];
    // Two friends never share a lane: they swap.
    if (friend?.goal === goal) {
      friend.goal = carrier.goal;
    }
    carrier.goal = goal;
  }

  private moveDefenders(): void {
    const { x: ballX } = this.runners[this.carrierIndex];
    for (const defender of this.group) {
      defender.eta -= STEP_MS;
      if (defender.target !== undefined) {
        const { x } = this.runners[defender.target];
        defender.x = moveTowards(defender.x, x, speed(BIG_SPEED, STEP_MS));
      } else if (defender.switchTo !== undefined) {
        if (defender.eta < SWITCH_ETA_MS) {
          defender.x = moveTowards(defender.x, defender.switchTo, speed(SWITCH_SPEED, STEP_MS));
        }
      } else if (this.mode === 'free' && defender.eta > DRIFT_UNTIL_MS) {
        defender.x = moveTowards(defender.x, ballX, speed(this.level.free.drift, STEP_MS));
      }
    }
    this.group = this.group.filter(({ eta }) => eta > FORGET_ETA_MS);
  }

  private isTackling({ x, eta, target }: MovingDefender): boolean {
    return (
      eta < TACKLE_FROM_MS &&
      eta > TACKLE_UNTIL_MS &&
      (target === undefined || target === this.carrierIndex) &&
      Math.abs(x - this.runners[this.carrierIndex].x) < TACKLE_DISTANCE
    );
  }

  private addWave(): void {
    this.wavesDone++;
    const { bigEvery } = this.level;
    // The second wave of each group: never the first one of a run, never none.
    if (bigEvery > 0 && this.wavesDone % bigEvery === 2 % bigEvery) {
      this.addDefender(this.runners[this.carrierIndex].x, { target: this.carrierIndex });
    } else if (this.mode === 'lanes') {
      this.addLaneWave();
    } else {
      this.addFreeWave();
    }
    this.nextWaveEta += this.level.intervalMs;
  }

  /** Some lanes are blocked, at least one never is. */
  private addLaneWave(): void {
    const { blocked, switching } = this.level.lanes;
    const count = blocked[0] + Math.floor(this.random() * (blocked[1] - blocked[0] + 1));
    const current = LANE_CENTERS.indexOf(this.runners[this.carrierIndex].goal);
    let lanes = shuffle([0, 1, 2], this.random);
    if (this.random() < AIM) {
      lanes = [current, ...lanes.filter((lane) => lane !== current)];
    }
    const used = lanes.slice(0, count);
    const open = lanes.find((lane) => !used.includes(lane))!;
    // Moves into the open lane, which opens its own.
    const switcher =
      count === 2 && this.random() < switching
        ? used.find((lane) => Math.abs(lane - open) === 1)
        : undefined;
    for (const lane of used) {
      this.addDefender(
        LANE_CENTERS[lane],
        lane === switcher ? { switchTo: LANE_CENTERS[open] } : {},
      );
    }
  }

  /** The way through is chosen first, then defenders are placed around it. */
  private addFreeWave(): void {
    const { defenders, gap } = this.level.free;
    const { x } = this.runners[this.carrierIndex];
    const centers = [0.15, 0.3, 0.45, 0.55, 0.7, 0.85];
    const away = centers.filter((center) => Math.abs(center - x) >= gap);
    const choices = this.random() < AIM ? away : centers;
    const way = choices[Math.floor(this.random() * choices.length)];

    const isAllowed = (place: number) =>
      place === clampToField(place) && Math.abs(place - way) >= gap - 1e-9;
    // The first one is in front of the player if possible, the others keep their distance.
    const places = isAllowed(x) ? [x] : [];
    const others = shuffle(
      Array.from({ length: 12 }, (_, i) => EDGE + (i * (1 - 2 * EDGE)) / 11),
      this.random,
    );
    for (const place of others) {
      if (isAllowed(place) && places.every((other) => Math.abs(other - place) >= 0.15)) {
        places.push(place);
      }
    }
    places.slice(0, defenders).forEach((place) => this.addDefender(place, {}));
  }

  private addDefender(x: number, extra: Pick<MovingDefender, 'switchTo' | 'target'>): void {
    const isBig = extra.target !== undefined;
    this.group.push({ id: this.nextId++, x, eta: this.nextWaveEta, isBig, ...extra });
  }
}
