import type { GameContext, GameInstance } from '../../core/game.model';
import { createPhaserGame } from '../shared/phaser-game';
import { MelodyScene } from './scenes/melody.scene';
import { PairsScene } from './scenes/pairs.scene';

export function createMusicMemoryGame(context: GameContext): GameInstance {
  const ModeScene = context.modeId === 'melody' ? MelodyScene : PairsScene;
  return createPhaserGame(context.parent, (density) => [new ModeScene(context, density)]);
}
