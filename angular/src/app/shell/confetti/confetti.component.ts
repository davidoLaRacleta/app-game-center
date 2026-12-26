import { Component } from '@angular/core';

const COLORS = ['#d62839', '#f5a300', '#2b8a3e', '#0b8793', '#1c64d1', '#7c3aed'];
const COUNT = 40;

/** Looks random, but always gives the same number from 0 to 1 for the same input. */
function scatter(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

/** Falls once over the whole parent, behind its content. Hidden when motion is reduced. */
@Component({
  selector: 'app-confetti',
  template: `
    @for (piece of pieces; track $index) {
      <span
        [style.left.%]="piece.left"
        [style.background]="piece.color"
        [style.animation-delay.ms]="piece.delay"
        [style.animation-duration.ms]="piece.duration"
        [style.--turn]="piece.turn"
      ></span>
    }
  `,
  styleUrl: './confetti.component.css',
  host: { 'aria-hidden': 'true' },
})
export class Confetti {
  /** Evenly spread over the width, at scattered moments. */
  protected readonly pieces = Array.from({ length: COUNT }, (_, i) => ({
    left: (100 * (i + scatter(i))) / COUNT,
    color: COLORS[Math.floor(scatter(i + 100) * COLORS.length)],
    delay: Math.round(900 * scatter(i + 200)),
    duration: Math.round(1800 + 900 * scatter(i + 300)),
    turn: `${i % 2 ? '' : '-'}${1 + (i % 3)}turn`,
  }));
}
