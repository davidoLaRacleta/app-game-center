import Phaser from 'phaser';
import { TRIES_TO_WIN } from '../logic/run-game';
import { drawLemon } from './food-drawings';

/** Space for the home and sound buttons, with the lemons between them. */
const TOP_BAND = 96;
const MAX_WIDTH = 760;
const SIDE_MARGIN = 16;
const STRIPE = 80;
/** Depth of the area behind a try line. */
const GOAL_DEPTH = 190;

export interface FieldState {
  /** Distances in pixels. */
  readonly traveled: number;
  readonly nextLineY: number;
  readonly previousLineY: number;
  readonly tries: number;
}

/** The field that scrolls, its try lines, and one lemon for each try. */
export class FieldView {
  left = 0;
  width = 0;
  private height = 0;
  private readonly graphics: Phaser.GameObjects.Graphics;
  /** Behind the lemons, so that the lines of the field do not cross them. */
  private readonly band: Phaser.GameObjects.Graphics;
  private readonly lemons: Phaser.GameObjects.Graphics[];
  private shownTries = -1;

  constructor(
    scene: Phaser.Scene,
    private readonly hasLanes: boolean,
  ) {
    // Costs nothing, unlike a rectangle as large as the screen.
    scene.cameras.main.setBackgroundColor(0x3f8f3a);
    this.graphics = scene.add.graphics();
    this.band = scene.add.graphics().setDepth(99);
    this.lemons = Array.from({ length: TRIES_TO_WIN }, () => scene.add.graphics().setDepth(100));
  }

  layout(width: number, height: number): void {
    this.height = height;
    this.width = Math.min(width - 2 * SIDE_MARGIN, MAX_WIDTH);
    this.left = (width - this.width) / 2;
    // The buttons take about 100 px on each side.
    const gap = Math.min(56, (width - 210) / TRIES_TO_WIN);
    const bandWidth = gap * TRIES_TO_WIN + 12;
    this.band
      .clear()
      .fillStyle(0x166534, 0.85)
      .fillRoundedRect((width - bandWidth) / 2, TOP_BAND / 2 - 26, bandWidth, 52, 26);
    this.lemons.forEach((lemon, index) =>
      lemon
        .setPosition(width / 2 + (index - (TRIES_TO_WIN - 1) / 2) * gap, TOP_BAND / 2)
        .setScale(gap / 56),
    );
  }

  draw({ traveled, nextLineY, previousLineY, tries }: FieldState): void {
    const { graphics: g, left, width, height } = this;
    g.clear().fillStyle(0x5cb550).fillRect(left, 0, width, height);
    g.fillStyle(0x67c25a);
    for (let y = (traveled % (2 * STRIPE)) - 2 * STRIPE; y < height; y += 2 * STRIPE) {
      g.fillRect(left, y, width, STRIPE);
    }
    if (this.hasLanes) {
      g.fillStyle(0xffffff, 0.55);
      for (let y = (traveled % STRIPE) - STRIPE; y < height; y += STRIPE) {
        for (const lane of [1, 2]) {
          g.fillRect(left + (width * lane) / 3 - 2, y, 4, STRIPE * 0.5);
        }
      }
    }
    g.fillStyle(0xffffff)
      .fillRect(left - 3, 0, 6, height)
      .fillRect(left + width - 3, 0, 6, height);
    this.drawGoal(previousLineY);
    this.drawGoal(nextLineY);

    if (tries !== this.shownTries) {
      this.shownTries = tries;
      this.lemons.forEach((lemon, index) => drawLemon(lemon.clear(), 46, index < tries));
    }
  }

  private drawGoal(lineY: number): void {
    const top = lineY - GOAL_DEPTH;
    if (top > this.height || lineY < -130) {
      return;
    }
    const { graphics: g, left, width } = this;
    g.fillStyle(0x3b82f6).fillRect(left, top, width, GOAL_DEPTH);
    g.fillStyle(0x60a5fa);
    const size = GOAL_DEPTH / 4;
    for (let row = 0; row < 4; row++) {
      for (let x = (row % 2) * size; x < width; x += 2 * size) {
        g.fillRect(left + x, top + row * size, Math.min(size, width - x), size);
      }
    }
    g.fillStyle(0xffffff)
      .fillRect(left, lineY - 5, width, 10)
      .fillRect(left, top - 3, width, 6);
    // The posts, in the shape of an H.
    const middle = left + width / 2;
    const half = width * 0.16;
    for (const x of [middle - half, middle + half]) {
      g.fillStyle(0xfacc15).fillRoundedRect(x - 5, top - 120, 10, 124, 5);
    }
    g.fillRect(middle - half, top - 60, 2 * half, 9);
  }
}
