import Phaser from 'phaser';
import type { Card } from '../logic/pairs-game';
import { TILE_RADIUS, TILE_SIZE, createNoteFace, createTile } from './note-face';

const HALF_FLIP_MS = 110;
const BACK_COLOR = 0x33415c;
const BACK_MOTIF_COLOR = 0x5c6f94;
/** Shared by every face of the hard level. */
const SECRET_COLOR = 0xa8518a;
const TICK_COLOR = 0x2b8a3e;

/** One card on the screen. It only shows what it is told, the rules are in PairsGame. */
export class CardView {
  /** Holds the position and size. It also receives the taps. */
  readonly root: Phaser.GameObjects.Container;
  /** Turns over, inside the root. */
  private readonly sides: Phaser.GameObjects.Container;
  private readonly back: Phaser.GameObjects.Graphics;
  private readonly face: Phaser.GameObjects.Container;
  private readonly foundMark: Phaser.GameObjects.Graphics;
  private isUp = false;

  constructor(
    private readonly scene: Phaser.Scene,
    card: Card,
    isSecret: boolean,
    private readonly isAnimated: boolean,
    textResolution: number,
  ) {
    this.back = this.createBack();
    this.face = isSecret
      ? this.createSecretFace()
      : createNoteFace(scene, card.note, textResolution);
    this.face.setVisible(false);
    this.foundMark = this.createFoundMark().setVisible(false);
    this.sides = scene.add.container(0, 0, [this.back, this.face]);
    this.root = scene.add
      .container(0, 0, [this.sides, this.foundMark])
      .setSize(TILE_SIZE, TILE_SIZE)
      .setInteractive();
  }

  place(x: number, y: number, size: number): void {
    this.root.setPosition(x, y).setScale(size / TILE_SIZE);
  }

  update(state: Card['state']): void {
    this.foundMark.setVisible(state === 'found');
    const isUp = state !== 'hidden';
    if (isUp === this.isUp) {
      return;
    }
    this.isUp = isUp;

    // A tween changes a value little by little over time. Here the card gets narrower,
    // shows its other side, then gets wider: it seems to turn over.
    this.scene.tweens.killTweensOf(this.sides);
    if (!this.isAnimated) {
      this.showSide();
      return;
    }
    this.scene.tweens.add({
      targets: this.sides,
      scaleX: 0,
      duration: HALF_FLIP_MS,
      onComplete: () => {
        this.showSide();
        this.scene.tweens.add({ targets: this.sides, scaleX: 1, duration: HALF_FLIP_MS });
      },
    });
  }

  /** Small jump, to answer a tap or to celebrate. */
  bounce(): void {
    if (this.isAnimated && !this.scene.tweens.isTweening(this.sides)) {
      this.scene.tweens.add({ targets: this.sides, y: -14, duration: 110, yoyo: true });
    }
  }

  private showSide(): void {
    this.back.setVisible(!this.isUp);
    this.face.setVisible(this.isUp);
  }

  private createBack(): Phaser.GameObjects.Graphics {
    return createTile(this.scene, BACK_COLOR)
      .lineStyle(8, BACK_MOTIF_COLOR)
      .strokeRoundedRect(-78, -78, 156, 156, 18)
      .fillStyle(BACK_MOTIF_COLOR)
      .fillCircle(0, 0, 26);
  }

  /** The same music note on every card: only the sound helps. */
  private createSecretFace(): Phaser.GameObjects.Container {
    const background = createTile(this.scene, SECRET_COLOR);
    const musicNote = this.scene.add
      .graphics()
      .fillStyle(0xffffff)
      .fillEllipse(-14, 40, 52, 40)
      .fillRect(1, -56, 11, 96)
      .fillRect(1, -56, 40, 24);
    return this.scene.add.container(0, 0, [background, musicNote]);
  }

  /** A white frame and a tick: they stand out on every color of card. */
  private createFoundMark(): Phaser.GameObjects.Graphics {
    const inset = TILE_SIZE / 2 - 12;
    return this.scene.add
      .graphics()
      .lineStyle(6, 0xffffff)
      .strokeRoundedRect(-inset, -inset, 2 * inset, 2 * inset, TILE_RADIUS - 12)
      .fillStyle(0xffffff)
      .fillCircle(72, -72, 26)
      .lineStyle(8, TICK_COLOR)
      .strokePoints(
        [
          new Phaser.Math.Vector2(60, -72),
          new Phaser.Math.Vector2(69, -62),
          new Phaser.Math.Vector2(85, -82),
        ],
        false,
      );
  }
}
