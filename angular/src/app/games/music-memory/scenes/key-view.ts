import Phaser from 'phaser';
import type { Note } from '../logic/notes';
import { TILE_RADIUS, TILE_SIZE, createNoteFace } from './note-face';

const RESTING_ALPHA = 0.35;
const LIT_SCALE = 1.06;
const GROW_MS = 80;

/** One key on the screen. It only shows what it is told, the rules are in MelodyGame. */
export class KeyView {
  /** Holds the position and size. It also receives the taps. */
  readonly root: Phaser.GameObjects.Container;
  /** Grows inside the root when the key is lit. */
  private readonly face: Phaser.GameObjects.Container;
  /** Shows the lit key without relying on its color. */
  private readonly light: Phaser.GameObjects.Graphics;
  private lightTimer?: Phaser.Time.TimerEvent;
  private isUsable = false;

  constructor(
    private readonly scene: Phaser.Scene,
    note: Note,
    private readonly isAnimated: boolean,
    textResolution: number,
  ) {
    const inset = TILE_SIZE / 2 - 7;
    this.light = scene.add
      .graphics()
      .lineStyle(14, 0xffffff)
      .strokeRoundedRect(-inset, -inset, 2 * inset, 2 * inset, TILE_RADIUS - 7)
      .lineStyle(5, 0x2b2d42)
      .strokeRoundedRect(-TILE_SIZE / 2, -TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, TILE_RADIUS)
      .setVisible(false);
    this.face = createNoteFace(scene, note, textResolution).add(this.light);
    this.root = scene.add
      .container(0, 0, [this.face])
      .setSize(TILE_SIZE, TILE_SIZE)
      .setInteractive();
    this.refresh();
  }

  get isLit(): boolean {
    return this.light.visible;
  }

  /** Size compared with the resting one. */
  get growth(): number {
    return this.face.scale;
  }

  place(x: number, y: number, size: number): void {
    this.root.setPosition(x, y).setScale(size / TILE_SIZE);
  }

  /** A key that cannot be used is faded, except while it is lit. */
  setUsable(isUsable: boolean): void {
    this.isUsable = isUsable;
    this.refresh();
  }

  lightUp(durationMs: number): void {
    this.lightTimer?.remove();
    this.setLit(true);
    this.lightTimer = this.scene.time.delayedCall(durationMs, () => this.setLit(false));
  }

  private setLit(isLit: boolean): void {
    this.light.setVisible(isLit);
    this.refresh();
    if (this.isAnimated) {
      this.scene.tweens.killTweensOf(this.face);
      this.scene.tweens.add({
        targets: this.face,
        scale: isLit ? LIT_SCALE : 1,
        duration: GROW_MS,
      });
    }
  }

  private refresh(): void {
    this.face.setAlpha(this.isUsable || this.isLit ? 1 : RESTING_ALPHA);
  }
}
