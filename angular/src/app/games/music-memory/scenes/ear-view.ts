import Phaser from 'phaser';

/** Side of the button, in CSS pixels. */
export const EAR_SIZE = 80;
const INK = 0x2b2d42;

/** Outlines of the ear, as x, y, x, y... The curves go through every point. */
const OUTER = [-15, -4, -12, -18, 2, -25, 16, -17, 17, -2, 9, 8, 5, 18, -3, 25, -12, 21, -14, 13];
const INNER = [-5, -4, -2, -12, 5, -13, 8, -6, 3, 1, 0, 8];

/** Round button to hear the melody again. It is dark while the melody is played. */
export class EarView {
  readonly root: Phaser.GameObjects.Container;
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics();
    this.root = scene.add
      .container(0, 0, [this.graphics])
      .setSize(EAR_SIZE, EAR_SIZE)
      .setInteractive();
    this.setListening(true);
  }

  setListening(isListening: boolean): void {
    const [background, ink] = isListening ? [INK, 0xffffff] : [0xffffff, INK];
    this.graphics
      .clear()
      .fillStyle(background)
      .fillCircle(0, 0, EAR_SIZE / 2)
      .lineStyle(3, INK)
      .strokeCircle(0, 0, EAR_SIZE / 2 - 1.5)
      .lineStyle(5, ink);
    for (const outline of [OUTER, INNER]) {
      this.graphics.strokePoints(new Phaser.Curves.Spline(outline).getPoints(48));
    }
  }
}
