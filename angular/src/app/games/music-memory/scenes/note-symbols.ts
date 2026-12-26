import Phaser from 'phaser';
import type { NoteSymbol } from '../logic/notes';

const { Vector2 } = Phaser.Math;
type Points = Phaser.Math.Vector2[];

/** Draws a symbol around (0, 0), in a box of about 100 x 100. */
export function drawSymbol(graphics: Phaser.GameObjects.Graphics, symbol: NoteSymbol): void {
  switch (symbol) {
    case 'circle':
      graphics.fillCircle(0, 0, 44);
      break;
    case 'square':
      graphics.fillRect(-39, -39, 78, 78);
      break;
    case 'triangle':
      fill(graphics, [-50, 40, 0, -46, 50, 40]);
      break;
    case 'diamond':
      fill(graphics, [0, -52, 40, 0, 0, 52, -40, 0]);
      break;
    case 'cross':
      fill(
        graphics,
        [
          -16, -46, 16, -46, 16, -16, 46, -16, 46, 16, 16, 16, 16, 46, -16, 46, -16, 16, -46, 16,
          -46, -16, -16, -16,
        ],
      );
      break;
    case 'star':
      graphics.fillPoints(star(), true);
      break;
    case 'heart':
      graphics.fillPoints(heart(), true);
      break;
    case 'moon':
      graphics.fillPoints(moon(), true);
      break;
  }
}

/** Fills a polygon given as x, y, x, y... */
function fill(graphics: Phaser.GameObjects.Graphics, coordinates: readonly number[]): void {
  const points: Points = [];
  for (let i = 0; i < coordinates.length; i += 2) {
    points.push(new Vector2(coordinates[i], coordinates[i + 1]));
  }
  graphics.fillPoints(points, true);
}

function star(): Points {
  return Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 === 0 ? 52 : 23;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    return new Vector2(radius * Math.cos(angle), radius * Math.sin(angle) + 4);
  });
}

function heart(): Points {
  return Array.from({ length: 120 }, (_, i) => {
    const t = (i / 120) * 2 * Math.PI;
    const x = 16 * Math.sin(t) ** 3;
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    return new Vector2(x * 2.9, -y * 2.9 - 6);
  });
}

/** Crescent: a large arc, then back along the edge of a second circle. */
function moon(): Points {
  const steps = 32;
  const arc = (x: number, radius: number, from: number, to: number): Points =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const angle = Phaser.Math.DegToRad(from + ((to - from) * i) / steps);
      return new Vector2(x + radius * Math.cos(angle), radius * Math.sin(angle));
    });
  // Both circles cross at the tips of the crescent.
  const tip = Phaser.Math.DegToRad(50);
  const outerRadius = 48;
  const innerX = 24;
  const tipX = outerRadius * Math.cos(tip);
  const tipY = outerRadius * Math.sin(tip);
  const innerRadius = Math.hypot(tipX - innerX, tipY);
  const innerTip = Phaser.Math.RadToDeg(Math.atan2(tipY, tipX - innerX));
  return [...arc(0, outerRadius, 50, 310), ...arc(innerX, innerRadius, 360 - innerTip, innerTip)];
}
