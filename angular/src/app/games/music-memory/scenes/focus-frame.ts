import Phaser from 'phaser';

const COLOR = 0x1d4ed8;
/** Space between an element and its frame. */
const GAP = 6;

/** Frame that shows what the keyboard is about to use. Hidden until an arrow is pressed. */
export class FocusFrame {
  private readonly graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics().setVisible(false);
    // The mouse and the fingers do not need it.
    scene.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.graphics.setVisible(false));
  }

  get visible(): boolean {
    return this.graphics.visible;
  }

  show(): void {
    this.graphics.setVisible(true);
  }

  /** Surrounds a square element, given by its center and its side. */
  place(x: number, y: number, size: number): void {
    const side = size + 2 * GAP;
    this.graphics
      .clear()
      .lineStyle(6, COLOR)
      .strokeRoundedRect(x - side / 2, y - side / 2, side, side, size * 0.16);
  }
}
