import Phaser from 'phaser';
import type { Note } from '../logic/notes';
import { drawSymbol } from './note-symbols';

/** Tiles are drawn at this size, then scaled to the size of the grid. */
export const TILE_SIZE = 200;
export const TILE_RADIUS = 28;

/** Rounded square, centered on (0, 0). */
export function createTile(scene: Phaser.Scene, color: number): Phaser.GameObjects.Graphics {
  return scene.add
    .graphics()
    .fillStyle(color)
    .fillRoundedRect(-TILE_SIZE / 2, -TILE_SIZE / 2, TILE_SIZE, TILE_SIZE, TILE_RADIUS);
}

/** Color, symbol and name of a note: the same in every mode. */
export function createNoteFace(
  scene: Phaser.Scene,
  note: Note,
  textResolution: number,
): Phaser.GameObjects.Container {
  const symbol = scene.add.graphics().setPosition(0, -24).fillStyle(0xffffff);
  drawSymbol(symbol, note.symbol);
  const name = scene.add
    .text(0, 60, note.name, {
      fontFamily: 'ui-rounded, system-ui, sans-serif',
      fontSize: '38px',
      fontStyle: 'bold',
      color: '#ffffff',
      resolution: textResolution,
    })
    .setOrigin(0.5);
  return scene.add.container(0, 0, [createTile(scene, note.color), symbol, name]);
}
