import Phaser from 'phaser';
import type { GameAudio } from '../../../core/audio.service';
import { NOTES } from '../logic/notes';

const NOTE_IDS = ['c4', 'e4', 'g4', 'c5'];
const NOTE_MS = 900;
const STEP_MS = 170;
const END_DELAY_MS = 900;

/** Rising notes, then the end. Phaser cancels all this if the game is destroyed. */
export function playFinale(scene: Phaser.Scene, audio: GameAudio, onEnd: () => void): void {
  NOTE_IDS.forEach((id, step) => {
    const { frequency } = NOTES.find((note) => note.id === id)!;
    scene.time.delayedCall(step * STEP_MS, () => audio.playNote(frequency, NOTE_MS));
  });
  scene.time.delayedCall(NOTE_IDS.length * STEP_MS + END_DELAY_MS, onEnd);
}
