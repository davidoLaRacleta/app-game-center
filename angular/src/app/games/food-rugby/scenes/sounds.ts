import type Phaser from 'phaser';
import type { GameAudio } from '../../../core/audio.service';
import type { Food } from './food-view';

/** Start, first and last frequency, duration. Times are in milliseconds. */
type Slide = readonly [start: number, from: number, to: number, duration: number];

const boing = (start: number, frequency: number): Slide[] => [
  [start, frequency, frequency * 2.4, 130],
  [start + 130, frequency * 2.4, frequency * 1.2, 170],
];

export const SOUNDS = {
  pass: [[0, 420, 980, 180]],
  /** Two whistles, then a little fanfare. */
  try: [
    [0, 1500, 1620, 130],
    [200, 1500, 1440, 420],
    [700, 523, 523, 160],
    [880, 659, 659, 160],
    [1060, 784, 1046, 500],
  ],
  sausage: [...boing(0, 160), ...boing(420, 200), ...boing(840, 250)],
  /** One small pop for each floret that leaves, then for each one that comes back. */
  broccoli: [
    [0, 300, 110, 200],
    ...[0, 1, 2, 3].map((i): Slide => [180 + i * 90, 500 + i * 120, 900 + i * 120, 70]),
    ...[0, 1, 2].map((i): Slide => [1450 + i * 90, 900 - i * 120, 500 - i * 120, 70]),
  ],
  /** The shell cracks, then the chick says hello. */
  egg: [
    [0, 260, 90, 160],
    [180, 700, 300, 60],
    [500, 1700, 2300, 90],
    [660, 1700, 2300, 90],
    [980, 1900, 2500, 140],
  ],
} satisfies Record<Food | 'pass' | 'try', Slide[]> as Record<Food | 'pass' | 'try', Slide[]>;

/** Phaser counts the time: the rest of a sound waits during a pause, and stops with the game. */
export function playSound(scene: Phaser.Scene, audio: GameAudio, name: keyof typeof SOUNDS): void {
  for (const [start, from, to, duration] of SOUNDS[name]) {
    const play = () => audio.playSlide(from, to, duration);
    if (start === 0) {
      play();
    } else {
      scene.time.delayedCall(start, play);
    }
  }
}
