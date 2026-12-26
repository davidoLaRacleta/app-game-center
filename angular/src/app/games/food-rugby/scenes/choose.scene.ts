import Phaser from 'phaser';
import type { GameContext } from '../../../core/game.model';
import { publishForTests } from '../../../core/test-access';
import { FocusFrame } from '../../shared/focus-frame';
import { fitToScreen } from '../../shared/phaser-game';
import { FOODS, FoodView } from './food-view';
import { playSound } from './sounds';

const TOP_BAND = 96;
const GAP = 24;
const MAX_CARD = 300;
const CARD_COLORS = [0xfed7aa, 0xbbf7d0, 0xddd6fe];
/** Time to see the character jump before the run. */
const START_DELAY_MS = 700;

/** Lets the player choose who runs. It changes nothing else. */
export class ChooseScene extends Phaser.Scene {
  private views: FoodView[] = [];
  private cards!: Phaser.GameObjects.Graphics;
  private zones: Phaser.GameObjects.Zone[] = [];
  private focusFrame!: FocusFrame;
  private focusedIndex = 0;
  private size = 0;
  private chosenAt?: { index: number; time: number };
  private isAnimated = true;

  constructor(
    private readonly context: GameContext,
    private readonly density: number,
  ) {
    super('choose');
  }

  create(): void {
    this.isAnimated = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.cards = this.add.graphics();
    this.views = FOODS.map((food) => new FoodView(this, food));
    this.zones = FOODS.map((_, index) =>
      this.add
        .zone(0, 0, 1, 1)
        .setInteractive()
        .on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.choose(index)),
    );
    this.focusFrame = new FocusFrame(this);
    fitToScreen(this, this.density, () => this.layout());
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKeydown(event));

    // Phaser enables the taps on new objects at the next frame: a test must wait for it.
    this.time.delayedCall(1, () =>
      publishForTests(() => ({
        screen: 'choose',
        focused: this.focusFrame.visible ? this.focusedIndex : null,
        foods: this.zones.map(({ x, y }, index) => ({ x, y, size: this.size, id: FOODS[index] })),
      })),
    );
  }

  override update(time: number): void {
    this.views.forEach((view, index) => {
      if (this.chosenAt?.index === index) {
        view.celebrate((time - this.chosenAt.time) / 1500, this.isAnimated);
      } else {
        view.run(time * 0.6 + index * 110, this.isAnimated);
      }
    });
  }

  private layout(): void {
    const width = this.scale.width / this.density;
    const height = this.scale.height / this.density - TOP_BAND;
    const isRow = width >= height;
    const count = FOODS.length;
    const [columns, rows] = isRow ? [count, 1] : [1, count];
    this.size = Math.min(
      (width - GAP * (columns + 1)) / columns,
      (height - GAP * rows) / rows,
      MAX_CARD,
    );
    const step = this.size + GAP;
    this.cards.clear();
    this.zones.forEach((zone, index) => {
      const offset = (index - (count - 1) / 2) * step;
      zone.setPosition(
        width / 2 + (isRow ? offset : 0),
        TOP_BAND + (height - GAP) / 2 + (isRow ? 0 : offset),
      );
      zone.setSize(this.size, this.size);
      (zone.input!.hitArea as Phaser.Geom.Rectangle).setSize(this.size, this.size);
      const [x, y] = [zone.x - this.size / 2, zone.y - this.size / 2];
      this.cards
        .fillStyle(CARD_COLORS[index])
        .fillRoundedRect(x, y, this.size, this.size, this.size * 0.14);
      this.views[index].place(zone.x, zone.y + this.size * 0.04, this.size * 0.68);
    });
    this.placeFocusFrame();
  }

  private choose(index: number): void {
    if (this.chosenAt) {
      return;
    }
    this.chosenAt = { index, time: this.time.now };
    playSound(this, this.context.audio, 'pass');
    this.time.delayedCall(START_DELAY_MS, () =>
      this.scene.start('run', { food: FOODS[index], friend: FOODS[(index + 1) % FOODS.length] }),
    );
  }

  private onKeydown({ key, repeat }: KeyboardEvent): void {
    if (key === 'Enter' || key === ' ') {
      if (this.focusFrame.visible && !repeat) {
        this.choose(this.focusedIndex);
      }
      return;
    }
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[key];
    if (step === undefined) {
      return;
    }
    // The first arrow only shows where the frame is.
    if (this.focusFrame.visible) {
      this.focusedIndex = Phaser.Math.Clamp(this.focusedIndex + step, 0, FOODS.length - 1);
    }
    this.focusFrame.show();
    this.placeFocusFrame();
  }

  private placeFocusFrame(): void {
    const { x, y } = this.zones[this.focusedIndex];
    this.focusFrame.place(x, y, this.size);
  }
}
