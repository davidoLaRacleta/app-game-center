import Phaser from 'phaser';
import type { GameContext } from '../../../core/game.model';
import { publishForTests } from '../../../core/test-access';
import { CardGrid, layOutCards } from '../logic/card-grid';
import { NOTES } from '../logic/notes';
import { PairsGame } from '../logic/pairs-game';
import { starsFor } from '../logic/star-thresholds';
import { CardView } from './card-view';

const NOTE_MS = 900;
/** Time to look at two different cards before they turn back. */
const MISS_MS = 1000;
/** Lets the last pair be heard before the final notes. */
const FINALE_DELAY_MS = 800;
const FINALE_STEP_MS = 170;
const FINALE_NOTE_IDS = ['c4', 'e4', 'g4', 'c5'];
const END_DELAY_MS = 900;

const FOCUS_COLOR = 0x1d4ed8;
/** Space between a card and the keyboard frame. */
const FOCUS_GAP = 6;

/**
 * A scene is one screen of a Phaser game. Phaser calls create() once when it starts.
 * The game loop then redraws the scene for every frame, about 60 times per second.
 * This one shows the pairs mode. Its positions are in CSS pixels.
 */
export class PairsScene extends Phaser.Scene {
  private readonly pairs: PairsGame;
  private cards: CardView[] = [];
  private grid!: CardGrid;
  private focusFrame!: Phaser.GameObjects.Graphics;
  private focusedIndex = 0;
  private startedAt = 0;

  constructor(
    private readonly context: GameContext,
    private readonly density: number,
  ) {
    super('pairs');
    this.pairs = new PairsGame(context.difficulty, Math.random);
  }

  create(): void {
    this.startedAt = this.time.now;
    // The camera turns CSS pixels into the pixels of the canvas.
    this.cameras.main.setOrigin(0, 0).setZoom(this.density);

    const isAnimated = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSecret = this.context.difficulty === 'hard';
    this.cards = this.pairs.cards.map(
      (card) => new CardView(this, card, isSecret, isAnimated, this.density * 1.3),
    );
    this.focusFrame = this.add.graphics().setVisible(false);
    this.layout();

    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => this.focusFrame.setVisible(false));
    this.cards.forEach(({ root }, index) =>
      root.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.flip(index)),
    );
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKeydown(event));

    // The scale manager outlives the scene, so its listener is removed by hand.
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this),
    );

    // Phaser enables the taps on new objects at the next frame: a test must wait for it.
    this.time.delayedCall(1, () => this.publishState());
  }

  private publishState(): void {
    publishForTests(() => ({
      tries: this.pairs.tries,
      columns: this.grid.columns,
      size: this.grid.size,
      focusedIndex: this.focusFrame.visible ? this.focusedIndex : null,
      cards: this.pairs.cards.map(({ note, state }, index) => ({
        ...this.grid.centers[index],
        noteId: note.id,
        state,
      })),
    }));
  }

  private layout(): void {
    this.grid = layOutCards(
      this.cards.length,
      this.scale.width / this.density,
      this.scale.height / this.density,
    );
    this.cards.forEach((card, index) => {
      const { x, y } = this.grid.centers[index];
      card.place(x, y, this.grid.size);
    });
    this.placeFocusFrame();
  }

  private flip(index: number): void {
    const result = this.pairs.flip(index);
    if (result === 'ignored') {
      return;
    }

    this.context.audio.playNote(this.pairs.cards[index].note.frequency, NOTE_MS);
    this.refreshCards();

    if (result === 'replayed') {
      this.cards[index].bounce();
    } else if (result === 'miss') {
      this.time.delayedCall(MISS_MS, () => {
        this.pairs.hideMissed();
        this.refreshCards();
      });
    } else if (result === 'won') {
      this.time.delayedCall(FINALE_DELAY_MS, () => this.playFinale());
    }
  }

  private refreshCards(): void {
    this.cards.forEach((card, index) => card.update(this.pairs.cards[index].state));
  }

  /** Rising notes, then the end screen. Phaser cancels all this if the game is destroyed. */
  private playFinale(): void {
    this.cards.forEach((card) => card.bounce());
    FINALE_NOTE_IDS.forEach((id, step) => {
      const { frequency } = NOTES.find((note) => note.id === id)!;
      this.time.delayedCall(step * FINALE_STEP_MS, () =>
        this.context.audio.playNote(frequency, NOTE_MS),
      );
    });
    this.time.delayedCall(FINALE_NOTE_IDS.length * FINALE_STEP_MS + END_DELAY_MS, () =>
      this.context.onFinish({
        gameId: 'music-memory',
        modeId: this.context.modeId,
        difficulty: this.context.difficulty,
        stars: starsFor(this.context.difficulty, this.pairs.tries),
        durationMs: Math.round(this.time.now - this.startedAt),
      }),
    );
  }

  private onKeydown(event: KeyboardEvent): void {
    const { columns } = this.grid;
    const column = this.focusedIndex % columns;
    switch (event.key) {
      case 'ArrowLeft':
        this.moveFocus(-1, column > 0);
        break;
      case 'ArrowRight':
        this.moveFocus(1, column < columns - 1);
        break;
      case 'ArrowUp':
        this.moveFocus(-columns, this.focusedIndex >= columns);
        break;
      case 'ArrowDown':
        this.moveFocus(columns, this.focusedIndex + columns < this.cards.length);
        break;
      case 'Enter':
      case ' ':
        if (this.focusFrame.visible && !event.repeat) {
          this.flip(this.focusedIndex);
        }
        break;
    }
  }

  /** The first arrow only shows where the frame is. */
  private moveFocus(offset: number, isPossible: boolean): void {
    if (this.focusFrame.visible && isPossible) {
      this.focusedIndex += offset;
    }
    this.focusFrame.setVisible(true);
    this.placeFocusFrame();
  }

  private placeFocusFrame(): void {
    const { size, centers } = this.grid;
    const { x, y } = centers[this.focusedIndex];
    const side = size + 2 * FOCUS_GAP;
    this.focusFrame
      .clear()
      .lineStyle(6, FOCUS_COLOR)
      .strokeRoundedRect(x - side / 2, y - side / 2, side, side, size * 0.16);
  }
}
