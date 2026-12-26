import Phaser from 'phaser';
import type { GameContext, GameInstance } from '../../core/game.model';
import { DemoScene } from './scenes/demo.scene';

export function createDemoGame(context: GameContext): GameInstance {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: context.parent,
    backgroundColor: '#fff6e5',
    // The canvas always has the size of its parent, rotation included.
    scale: { mode: Phaser.Scale.RESIZE, expandParent: false },
    input: { activePointers: 5, keyboard: { target: context.parent } },
    // AudioService owns the only audio context of the app.
    audio: { noAudio: true },
    banner: false,
    scene: new DemoScene(context),
  });

  return {
    pause: () => game.pause(),
    resume: () => game.resume(),
    destroy: () => game.destroy(true),
  };
}
