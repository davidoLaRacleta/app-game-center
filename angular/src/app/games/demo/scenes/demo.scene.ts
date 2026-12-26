import Phaser from 'phaser';
import type { GameContext } from '../../../core/game.model';

const TAPS_TO_FINISH = 5;
const END_DELAY_MS = 600;
/** C, D, E, G, A: one note and one color per tap. */
const NOTES = [261.63, 293.66, 329.63, 392, 440];
const COLORS = [0xe11d48, 0xf59e0b, 0x16a34a, 0x2563eb, 0x7c3aed];

/**
 * A scene is one screen of a Phaser game. Phaser calls create() once when it starts.
 * The game loop then redraws the scene for every frame, about 60 times per second.
 */
export class DemoScene extends Phaser.Scene {
  private shape!: Phaser.GameObjects.Arc;
  private taps = 0;
  private startedAt = 0;

  constructor(private readonly context: GameContext) {
    super('demo');
  }

  create(): void {
    this.startedAt = this.time.now;
    this.shape = this.add.circle(0, 0, 1, COLORS[0]).setInteractive();
    this.layout();

    this.shape.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.tap());
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (!event.repeat && (event.key === 'Enter' || event.key === ' ')) {
        this.tap();
      }
    });

    // The scale manager outlives the scene, so its listener is removed by hand.
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this),
    );
  }

  private layout(): void {
    const { width, height } = this.scale;
    this.shape.setPosition(width / 2, height / 2).setRadius(Math.min(width, height) / 4);
  }

  private tap(): void {
    if (this.taps >= TAPS_TO_FINISH) {
      return;
    }
    this.context.audio.playNote(NOTES[this.taps]);
    this.shape.setFillStyle(COLORS[this.taps]);
    this.taps++;
    this.bounce();

    if (this.taps === TAPS_TO_FINISH) {
      // Leaves time to hear and see the last tap. Phaser cancels it if the game is destroyed.
      this.time.delayedCall(END_DELAY_MS, () => this.finish());
    }
  }

  private bounce(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    // A tween changes a value little by little over time, here the size of the shape.
    this.tweens.killTweensOf(this.shape);
    this.shape.setScale(1);
    this.tweens.add({ targets: this.shape, scale: 1.2, duration: 120, yoyo: true });
  }

  private finish(): void {
    this.context.onFinish({
      gameId: 'demo',
      modeId: this.context.modeId,
      difficulty: this.context.difficulty,
      stars: 3,
      durationMs: Math.round(this.time.now - this.startedAt),
    });
  }
}
