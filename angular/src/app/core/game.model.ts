import type { GameAudio } from './audio.service';

export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export interface GameMode {
  id: string;
  title: string;
  /** SVG path data, drawn in a 24 x 24 box. */
  icon: string;
}

export interface GameResult {
  gameId: string;
  modeId: string;
  difficulty: Difficulty;
  stars: 1 | 2 | 3;
  durationMs: number;
}

export interface GameContext {
  /** Element that the game fills. It also receives the keyboard events. */
  parent: HTMLElement;
  modeId: string;
  difficulty: Difficulty;
  audio: GameAudio;
  onFinish(result: GameResult): void;
  onExit(): void;
}

export interface GameInstance {
  pause(): void;
  resume(): void;
  destroy(): void;
}

export interface GameDefinition {
  id: string;
  title: string;
  /** SVG path data, drawn in a 24 x 24 box. */
  icon: string;
  color: string;
  /** At least one. */
  modes: readonly GameMode[];
  load(): Promise<(context: GameContext) => GameInstance>;
}
