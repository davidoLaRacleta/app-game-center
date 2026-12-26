import Phaser from 'phaser';
import type { GameContext } from '../../../core/game.model';
import { publishForTests } from '../../../core/test-access';
import { fitToScreen } from '../../shared/phaser-game';
import { CLEARED_MS, RunGame, RunEvent, RugbyMode } from '../logic/run-game';
import { starsFor } from '../logic/star-thresholds';
import { pickTeam } from '../logic/teams';
import { FieldView } from './field-view';
import { drawLemon } from './food-drawings';
import { DefenderView, Food, FoodView } from './food-view';
import { playSound } from './sounds';

/** Height of the runners on the screen: there is room for a finger below them. */
const RUNNER_HEIGHT = 0.76;
/** A long freeze must not make the runner jump into a defender. */
const MAX_FRAME_MS = 100;
const BALL_SPEED = 0.018;
const CONFETTI_COLORS = [0xfacc15, 0xf472b6, 0x60a5fa, 0xffffff, 0xfb923c];
const CONFETTI_COUNT = 36;

/** Shows the attack, and turns touches and keys into orders. */
export class RunScene extends Phaser.Scene {
  private readonly run: RunGame;
  /** The same one during the whole play. */
  private readonly team = pickTeam(Math.random);
  private isAnimated = true;
  private field!: FieldView;
  private runners: FoodView[] = [];
  private readonly defenders = new Map<number, DefenderView>();
  private ball!: Phaser.GameObjects.Graphics;
  /** Ring around the friend, arrows, stars and confetti. */
  private marks!: Phaser.GameObjects.Graphics;
  private ballPosition?: { x: number; y: number };
  private runnerY = 0;
  private size = 0;
  private hasSteered = false;
  /** Arrow keys that are held, the last one leads. */
  private heldKeys: (-1 | 1)[] = [];
  private startedAt = 0;

  constructor(
    private readonly context: GameContext,
    private readonly density: number,
  ) {
    super('run');
    this.run = new RunGame(context.modeId as RugbyMode, context.difficulty, Math.random);
  }

  create({ food, friend }: { food: Food; friend: Food }): void {
    this.startedAt = this.time.now;
    this.isAnimated = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.field = new FieldView(this, this.run.mode === 'lanes');
    this.runners = [food, friend]
      .slice(0, this.run.positions.length)
      .map((id) => new FoodView(this, id));
    this.runners.forEach(({ root }) => root.setDepth(20));
    this.ball = this.add.graphics().setDepth(30);
    drawLemon(this.ball, 40);
    this.marks = this.add.graphics().setDepth(40);
    fitToScreen(this, this.density, () => this.layout());

    this.input.on(Phaser.Input.Events.POINTER_DOWN, (pointer: Phaser.Input.Pointer) =>
      this.onPointerDown(pointer),
    );
    this.input.on(Phaser.Input.Events.POINTER_MOVE, (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown && this.run.mode === 'free') {
        this.steerTo(pointer);
      }
    });
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKeydown(event));
    this.input.keyboard?.on('keyup', ({ key }: KeyboardEvent) => {
      this.heldKeys = this.heldKeys.filter((held) => held !== directionOf(key));
    });
    // The end of a key press is not received while the page is hidden.
    const releaseKeys = () => (this.heldKeys = []);
    this.game.events.on(Phaser.Core.Events.BLUR, releaseKeys);
    this.game.events.on(Phaser.Core.Events.PAUSE, releaseKeys);

    publishForTests(
      () => this.readState(),
      (ms) => {
        this.advance(ms);
        this.draw(0);
      },
    );
  }

  override update(_time: number, delta: number): void {
    const ms = Math.min(delta, MAX_FRAME_MS);
    if (this.run.mode === 'free' && this.heldKeys.length > 0) {
      this.run.steerBy(this.heldKeys.at(-1)!);
    }
    this.advance(ms);
    this.draw(ms);
  }

  private advance(ms: number): void {
    this.run.update(ms).forEach((event) => this.react(event));
  }

  private react(event: RunEvent): void {
    if (event === 'won') {
      const { modeId, difficulty } = this.context;
      this.context.onFinish({
        gameId: 'food-rugby',
        modeId,
        difficulty,
        stars: starsFor(difficulty, this.run.tackles),
        durationMs: Math.round(this.time.now - this.startedAt),
      });
    } else {
      const sound = event === 'try' ? 'try' : this.runners[this.run.carrier].food;
      playSound(this, this.context.audio, sound);
    }
  }

  private layout(): void {
    const width = this.scale.width / this.density;
    const height = this.scale.height / this.density;
    this.field.layout(width, height);
    this.runnerY = height * RUNNER_HEIGHT;
    this.size = Phaser.Math.Clamp(Math.min(this.field.width * 0.24, height * 0.17), 64, 130);
    this.ballPosition = undefined;
    this.draw(0);
  }

  private toX(position: number): number {
    return this.field.left + position * this.field.width;
  }

  /** Something that is far away appears above the screen. */
  private toY(eta: number): number {
    return this.runnerY - this.toDistance(eta);
  }

  private toDistance(ms: number): number {
    return (ms / this.run.visibleMs) * (this.runnerY + this.size);
  }

  private draw(ms: number): void {
    const { run } = this;
    this.field.draw({
      traveled: this.toDistance(run.traveledMs),
      nextLineY: this.toY(run.tryEta),
      previousLineY: this.toY(-run.sinceLineMs),
      tries: run.tries,
    });
    this.drawRunners();
    this.drawDefenders();
    this.drawBall(ms);
    this.drawMarks();
  }

  private drawRunners(): void {
    const { phase, phaseProgress, positions, carrier, traveledMs } = this.run;
    this.runners.forEach((view, index) => {
      view.place(this.toX(positions[index]), this.runnerY, this.size);
      if (phase === 'tackled' && index === carrier) {
        view.fall(phaseProgress, this.isAnimated);
      } else if (phase === 'try' || phase === 'won') {
        view.celebrate(phaseProgress, this.isAnimated);
      } else {
        view.run(traveledMs + index * 120, this.isAnimated);
      }
    });
  }

  private drawDefenders(): void {
    const { defenders, phase, phaseProgress, traveledMs } = this.run;
    const seen = new Set(defenders.map(({ id }) => id));
    for (const [id, view] of this.defenders) {
      if (!seen.has(id)) {
        view.destroy();
        this.defenders.delete(id);
      }
    }
    for (const { id, x, eta, isBig } of defenders) {
      let view = this.defenders.get(id);
      if (!view) {
        view = new DefenderView(this, id, isBig, this.team);
        this.defenders.set(id, view);
      }
      view.place(this.toX(x), this.toY(eta), this.size * (isBig ? 1.15 : 0.95));
      view.run(traveledMs + id * 90, this.isAnimated);
      // In front of the runners once it has passed them.
      view.root.setDepth(eta < 0 ? 25 : 10);
      // Those that will be gone after the joke leave little by little.
      const isLeaving = phase === 'tackled' && eta <= CLEARED_MS;
      view.root.setAlpha(isLeaving ? Phaser.Math.Clamp((1 - phaseProgress) * 4, 0, 1) : 1);
    }
  }

  /** The ball flies to the runner who receives it. */
  private drawBall(ms: number): void {
    const { positions, carrier, phase } = this.run;
    const target = {
      x: this.toX(positions[carrier]) + this.size * 0.36,
      y: this.runnerY + this.size * (phase === 'tackled' ? 0.42 : 0.14),
    };
    const ratio = this.ballPosition ? 1 - Math.exp(-BALL_SPEED * ms) : 1;
    const from = this.ballPosition ?? target;
    this.ballPosition = {
      x: Phaser.Math.Linear(from.x, target.x, ratio),
      y: Phaser.Math.Linear(from.y, target.y, ratio),
    };
    this.ball
      .setPosition(this.ballPosition.x, this.ballPosition.y)
      .setScale(this.size / 100)
      .setAngle(-25);
  }

  private drawMarks(): void {
    const { phase, phaseProgress, positions, carrier, mustPass } = this.run;
    const { size, runnerY } = this;
    const x = this.toX(positions[carrier]);
    // The stars of a tackle turn behind the runner: its face is the joke.
    this.marks.clear().setDepth(phase === 'tackled' ? 15 : 40);

    if (phase === 'running' && mustPass) {
      const pulse = this.isAnimated ? (Math.sin(this.run.traveledMs / 90) + 1) / 2 : 0.5;
      this.marks
        .lineStyle(8, 0xfacc15)
        .strokeCircle(this.toX(positions[1 - carrier]), runnerY, size * (0.68 + pulse * 0.1));
    }
    if (phase === 'running' && !this.hasSteered) {
      this.marks.fillStyle(0xffffff, 0.95);
      for (const side of [-1, 1]) {
        const start = x + side * size * 0.75;
        const half = size * 0.22;
        this.marks.fillTriangle(
          start,
          runnerY - half,
          start,
          runnerY + half,
          start + side * half * 1.3,
          runnerY,
        );
      }
    }
    if (phase === 'tackled') {
      const turn = this.isAnimated ? phaseProgress * Math.PI * 4 : 0;
      this.marks.fillStyle(0xfde047);
      for (let i = 0; i < 3; i++) {
        const angle = turn + (i * Math.PI * 2) / 3;
        const [dx, dy] = [Math.cos(angle) * size * 0.75, Math.sin(angle) * size * 0.2];
        this.drawStar(x + dx, runnerY + dy, size * 0.1);
      }
    }
    if (phase === 'try' && this.isAnimated) {
      this.drawConfetti(x, phaseProgress);
    }
  }

  private drawStar(x: number, y: number, radius: number): void {
    const points = Array.from({ length: 10 }, (_, i) => {
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const distance = i % 2 ? radius * 0.45 : radius;
      return new Phaser.Math.Vector2(
        x + Math.cos(angle) * distance,
        y + Math.sin(angle) * distance,
      );
    });
    this.marks.fillPoints(points, true);
  }

  /** Thrown from the runner, then falls. */
  private drawConfetti(x: number, progress: number): void {
    const alpha = Phaser.Math.Clamp((1 - progress) * 3, 0, 1);
    const spread = 1 - (1 - progress) ** 4;
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      // Spreads directions and speeds without an order that can be seen.
      const angle = -Math.PI * ((i * 0.7549) % 1);
      const speed = this.size * (2 + ((i * 0.5698) % 1) * 3);
      this.marks
        .fillStyle(CONFETTI_COLORS[i % CONFETTI_COLORS.length], alpha)
        .fillRect(
          x + Math.cos(angle) * speed * spread,
          this.runnerY + Math.sin(angle) * speed * spread + this.size * 4 * progress ** 2,
          10,
          10,
        );
    }
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    const { positions, carrier } = this.run;
    const friend = positions[1 - carrier];
    if (friend !== undefined) {
      const { x, y } = this.toField(pointer);
      const distance = Phaser.Math.Distance.Between(x, y, this.toX(friend), this.runnerY);
      if (distance < this.size * 0.7) {
        this.pass();
        return;
      }
    }
    this.steerTo(pointer);
  }

  private toField({ x, y }: Phaser.Input.Pointer): { x: number; y: number } {
    return { x: x / this.density, y: y / this.density };
  }

  private steerTo(pointer: Phaser.Input.Pointer): void {
    this.hasSteered = true;
    this.run.steer((this.toField(pointer).x - this.field.left) / this.field.width);
  }

  private pass(): void {
    if (this.run.pass()) {
      playSound(this, this.context.audio, 'pass');
    }
  }

  private onKeydown({ key, repeat }: KeyboardEvent): void {
    if (repeat) {
      return;
    }
    if (key === 'Enter' || key === ' ') {
      this.pass();
      return;
    }
    const direction = directionOf(key);
    if (direction) {
      this.hasSteered = true;
      this.heldKeys = [...this.heldKeys.filter((held) => held !== direction), direction];
      this.run.steerBy(direction);
    }
  }

  private readState(): unknown {
    const { run } = this;
    return {
      screen: 'run',
      team: this.team.id,
      phase: run.phase,
      tries: run.tries,
      tackles: run.tackles,
      carrier: run.carrier,
      mustPass: run.mustPass,
      traveledMs: run.traveledMs,
      field: { left: this.field.left, width: this.field.width },
      size: this.size,
      runners: this.runners.map(({ food, root, isLying }) => ({
        food,
        x: root.x,
        y: root.y,
        isLying,
      })),
      defenders: run.defenders.map(({ x, eta, isBig }) => ({ x: this.toX(x), eta, isBig })),
    };
  }
}

function directionOf(key: string): -1 | 1 | undefined {
  return key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : undefined;
}
