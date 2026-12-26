import Phaser from 'phaser';
import type { GameContext, GameInstance } from '../../core/game.model';
import { MelodyScene } from './scenes/melody.scene';
import { PairsScene } from './scenes/pairs.scene';

/** More would cost a lot of drawing for no visible gain. */
const MAX_DENSITY = 2;

export function createMusicMemoryGame(context: GameContext): GameInstance {
  const { parent } = context;
  // Screen pixels per CSS pixel: 2 on an iPad. Phaser ignores it, which would look blurry.
  const density = Math.min(Math.max(window.devicePixelRatio, 1), MAX_DENSITY);

  const ModeScene = context.modeId === 'melody' ? MelodyScene : PairsScene;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#fff6e5',
    // The canvas has every pixel of the screen, and the zoom shows it at the size of its parent.
    scale: {
      mode: Phaser.Scale.NONE,
      width: parent.clientWidth * density,
      height: parent.clientHeight * density,
      zoom: 1 / density,
      expandParent: false,
    },
    // By default, Phaser counts too little time when frames are slow: one second would last two.
    fps: { smoothStep: false },
    input: { activePointers: 5, keyboard: { target: parent } },
    // AudioService owns the only audio context of the app.
    audio: { noAudio: true },
    banner: false,
    scene: new ModeScene(context, density),
  });

  const resizeObserver = new ResizeObserver(() => {
    game.scale.resize(parent.clientWidth * density, parent.clientHeight * density);
    // Makes Phaser update the CSS size of the canvas, whatever the density.
    game.scale.setZoom(1 / density);
  });
  resizeObserver.observe(parent);

  return {
    pause: () => game.pause(),
    resume: () => game.resume(),
    destroy: () => {
      resizeObserver.disconnect();
      game.destroy(true);
    },
  };
}
