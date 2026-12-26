import Phaser from 'phaser';
import type { GameInstance } from '../../core/game.model';

/** More would cost a lot of drawing for no visible gain. */
const MAX_DENSITY = 2;

/**
 * Runs scenes in an element of the page. The first one starts at once, the others when
 * they are asked for. The scenes receive the density, to give to fitToScreen().
 */
export function createPhaserGame(
  parent: HTMLElement,
  createScenes: (density: number) => Phaser.Scene[],
): GameInstance {
  // Screen pixels per CSS pixel: 2 on an iPad. Phaser ignores it, which would look blurry.
  const density = Math.min(Math.max(window.devicePixelRatio, 1), MAX_DENSITY);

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
    scene: createScenes(density),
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

/** Lets a scene use CSS pixels, and lays it out now and each time its size changes. */
export function fitToScreen(scene: Phaser.Scene, density: number, layout: () => void): void {
  // The camera turns CSS pixels into the pixels of the canvas.
  scene.cameras.main.setOrigin(0, 0).setZoom(density);
  layout();
  // The scale manager outlives the scene, so its listener is removed by hand.
  scene.scale.on(Phaser.Scale.Events.RESIZE, layout);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    scene.scale.off(Phaser.Scale.Events.RESIZE, layout),
  );
}
