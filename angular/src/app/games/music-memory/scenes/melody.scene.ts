import Phaser from 'phaser';
import type { GameContext } from '../../../core/game.model';
import { publishForTests } from '../../../core/test-access';
import { CardGrid, TOP_BAND, layOutCards, moveInGrid } from '../logic/card-grid';
import { MelodyGame } from '../logic/melody-game';
import { starsFor } from '../logic/star-thresholds';
import { EAR_SIZE, EarView } from './ear-view';
import { playFinale } from './finale';
import { FocusFrame } from './focus-frame';
import { KeyView } from './key-view';

const NOTE_MS = 700;
/** Time from one note of the sequence to the next. */
const STEP_MS = 600;
const SLOW_STEP_MS = 900;
/** Part of a step during which the key is lit. The rest separates it from the next one. */
const LIT_RATIO = 0.75;
/** Quiet moment before the sequence is played. */
const LISTEN_DELAY_MS = 1000;
const PRESS_LIT_MS = 300;
const FINALE_DELAY_MS = 800;

/** Shows the melody mode: the game plays a sequence, then the player reproduces it. */
export class MelodyScene extends Phaser.Scene {
  private readonly melody: MelodyGame;
  private keys: KeyView[] = [];
  private ear!: EarView;
  private grid!: CardGrid;
  private focusFrame!: FocusFrame;
  /** Key reached with the keyboard. It is kept while the frame is on the ear. */
  private focusedIndex = 0;
  private isEarFocused = false;
  private startedAt = 0;

  constructor(
    private readonly context: GameContext,
    private readonly density: number,
  ) {
    super('melody');
    this.melody = new MelodyGame(context.difficulty, Math.random);
  }

  create(): void {
    this.startedAt = this.time.now;
    // The camera turns CSS pixels into the pixels of the canvas.
    this.cameras.main.setOrigin(0, 0).setZoom(this.density);

    const isAnimated = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.keys = this.melody.keys.map(
      (note) => new KeyView(this, note, isAnimated, this.density * 1.3),
    );
    this.ear = new EarView(this);
    this.focusFrame = new FocusFrame(this);
    this.layout();

    this.keys.forEach(({ root }, index) =>
      root.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.press(index)),
    );
    this.ear.root.on(Phaser.Input.Events.GAMEOBJECT_POINTER_DOWN, () => this.listenAgain());
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => this.onKeydown(event));

    // The scale manager outlives the scene, so its listener is removed by hand.
    this.scale.on(Phaser.Scale.Events.RESIZE, this.layout, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      this.scale.off(Phaser.Scale.Events.RESIZE, this.layout, this),
    );

    this.playSequence();
    // Phaser enables the taps on new objects at the next frame: a test must wait for it.
    this.time.delayedCall(1, () => this.publishState());
  }

  private publishState(): void {
    publishForTests(() => ({
      isAnswering: this.melody.isAnswering,
      sequence: this.melody.sequence,
      errors: this.melody.errors,
      columns: this.grid.columns,
      size: this.grid.size,
      focused: !this.focusFrame.visible ? null : this.isEarFocused ? 'ear' : this.focusedIndex,
      ear: { x: this.ear.root.x, y: this.ear.root.y, size: EAR_SIZE },
      keys: this.keys.map(({ isLit, growth }, index) => ({
        ...this.grid.centers[index],
        noteId: this.melody.keys[index].id,
        isLit,
        growth,
      })),
    }));
  }

  private layout(): void {
    const width = this.scale.width / this.density;
    this.grid = layOutCards(this.keys.length, width, this.scale.height / this.density);
    this.keys.forEach((key, index) => {
      const { x, y } = this.grid.centers[index];
      key.place(x, y, this.grid.size);
    });
    // Between the home and sound buttons.
    this.ear.root.setPosition(width / 2, TOP_BAND / 2);
    this.placeFocusFrame();
  }

  /**
   * Plays the whole sequence, then lets the player answer. The rules refuse to start
   * another one meanwhile, and Phaser cancels all this if the game is destroyed.
   */
  private playSequence(): void {
    this.showTurn();
    const { sequence, isSlow } = this.melody;
    const step = isSlow ? SLOW_STEP_MS : STEP_MS;
    sequence.forEach((index, position) =>
      this.time.delayedCall(LISTEN_DELAY_MS + position * step, () =>
        this.playKey(index, step * LIT_RATIO),
      ),
    );
    this.time.delayedCall(LISTEN_DELAY_MS + sequence.length * step, () => {
      this.melody.startAnswer();
      this.showTurn();
    });
  }

  /** Full colors when it is the player's turn, dark ear when it is time to listen. */
  private showTurn(): void {
    const { isAnswering } = this.melody;
    this.keys.forEach((key) => key.setUsable(isAnswering));
    this.ear.setListening(!isAnswering);
  }

  private playKey(index: number, litMs: number): void {
    this.context.audio.playNote(this.melody.keys[index].frequency, NOTE_MS);
    this.keys[index].lightUp(litMs);
  }

  private press(index: number): void {
    const result = this.melody.press(index);
    if (result === 'ignored') {
      return;
    }
    this.playKey(index, PRESS_LIT_MS);

    if (result === 'wrong' || result === 'complete') {
      this.playSequence();
    } else if (result === 'won') {
      this.time.delayedCall(FINALE_DELAY_MS, () => this.celebrate());
    }
  }

  private listenAgain(): void {
    if (this.melody.listenAgain()) {
      this.playSequence();
    }
  }

  private celebrate(): void {
    this.keys.forEach((key) => key.lightUp(FINALE_DELAY_MS));
    playFinale(this, this.context.audio, () =>
      this.context.onFinish({
        gameId: 'music-memory',
        modeId: this.context.modeId,
        difficulty: this.context.difficulty,
        stars: starsFor('melody', this.context.difficulty, this.melody.errors),
        durationMs: Math.round(this.time.now - this.startedAt),
      }),
    );
  }

  private onKeydown({ key, repeat }: KeyboardEvent): void {
    if (key === 'Enter' || key === ' ') {
      if (this.focusFrame.visible && !repeat) {
        if (this.isEarFocused) {
          this.listenAgain();
        } else {
          this.press(this.focusedIndex);
        }
      }
      return;
    }

    const { columns } = this.grid;
    const target = moveInGrid(key, this.focusedIndex, columns, this.keys.length);
    if (target === undefined) {
      return;
    }
    // The first arrow only shows where the frame is.
    if (this.focusFrame.visible) {
      if (this.isEarFocused) {
        this.isEarFocused = key !== 'ArrowDown';
      } else if (key === 'ArrowUp' && this.focusedIndex < columns) {
        this.isEarFocused = true;
      } else {
        this.focusedIndex = target;
      }
    }
    this.focusFrame.show();
    this.placeFocusFrame();
  }

  private placeFocusFrame(): void {
    if (this.isEarFocused) {
      this.focusFrame.place(this.ear.root.x, this.ear.root.y, EAR_SIZE);
    } else {
      const { x, y } = this.grid.centers[this.focusedIndex];
      this.focusFrame.place(x, y, this.grid.size);
    }
  }
}
