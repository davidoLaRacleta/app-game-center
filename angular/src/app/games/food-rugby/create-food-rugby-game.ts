import type { GameContext, GameInstance } from '../../core/game.model';
import { createPhaserGame } from '../shared/phaser-game';
import { ChooseScene } from './scenes/choose.scene';
import { RunScene } from './scenes/run.scene';

export function createFoodRugbyGame(context: GameContext): GameInstance {
  return createPhaserGame(context.parent, (density) => [
    new ChooseScene(context, density),
    new RunScene(context, density),
  ]);
}
