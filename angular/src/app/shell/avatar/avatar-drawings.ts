import type { AvatarId } from '../../core/avatars';

/** One colored shape: its fill, then its SVG path data in a 100 x 100 box. */
type Shape = readonly [fill: string, path: string];

const INK = '#2b2d42';

function ellipse(x: number, y: number, radiusX: number, radiusY = radiusX): string {
  const arc = `a${radiusX} ${radiusY} 0 1 0`;
  return `M${x - radiusX} ${y}${arc} ${2 * radiusX} 0${arc} ${-2 * radiusX} 0z`;
}

/** The same ellipse on both sides of the face. */
function pair(distance: number, y: number, radiusX: number, radiusY = radiusX): string {
  return ellipse(50 - distance, y, radiusX, radiusY) + ellipse(50 + distance, y, radiusX, radiusY);
}

const background = (color: string): Shape => [color, ellipse(50, 50, 50)];
const eyes: Shape = [INK, pair(13, 52, 4.5)];

/** Drawn from back to front. */
export const AVATAR_DRAWINGS: Record<AvatarId, readonly Shape[]> = {
  cat: [
    background('#ffd6a5'),
    ['#6b7280', 'M22 48 24 14 46 30zM78 48 76 14 54 30z'],
    ['#fda4af', 'M27 36 28 22 38 30zM73 36 72 22 62 30z'],
    ['#6b7280', ellipse(50, 55, 31, 28)],
    eyes,
    ['#fda4af', 'M45 61h10l-5 6z'],
    [INK, 'M10 60h16v2H10zM10 67h16v2H10zM74 60h16v2H74zM74 67h16v2H74z'],
  ],
  dog: [
    background('#bde0fe'),
    ['#d6a06a', ellipse(50, 53, 28, 30)],
    ['#7c4a21', pair(29, 48, 10, 22)],
    ['#fff', ellipse(50, 67, 16, 13)],
    eyes,
    [INK, ellipse(50, 62, 6, 4.5)],
    ['#f87171', 'M45 71h10v5a5 5 0 0 1-10 0z'],
  ],
  rabbit: [
    background('#c7f0bd'),
    ['#fff', pair(12, 25, 8, 22)],
    ['#fda4af', pair(12, 26, 4, 15)],
    ['#fff', ellipse(50, 61, 27, 25)],
    [INK, pair(12, 57, 4.5)],
    ['#fda4af', ellipse(50, 66, 4, 3)],
    ['#e5e7eb', 'M45 73h4.5v8H45zM50.5 73H55v8h-4.5z'],
  ],
  bear: [
    background('#fde68a'),
    ['#8b5a2b', pair(23, 29, 12)],
    ['#e0b58a', pair(23, 29, 6)],
    ['#8b5a2b', ellipse(50, 55, 31, 29)],
    ['#e0b58a', ellipse(50, 66, 14, 11)],
    eyes,
    [INK, ellipse(50, 61, 5.5, 4)],
  ],
  fox: [
    background('#c4b5fd'),
    ['#ea580c', 'M18 14 44 32 22 54zM82 14 56 32 78 54z'],
    ['#ea580c', 'M18 44Q50 18 82 44 78 70 50 86 22 70 18 44z'],
    ['#fff', 'M19 50Q38 52 50 72 62 52 81 50 75 72 50 86 25 72 19 50z'],
    [INK, pair(14, 49, 4.5)],
    [INK, ellipse(50, 83, 6, 4.5)],
  ],
  panda: [
    background('#fbcfe8'),
    [INK, pair(24, 28, 12)],
    ['#fff', ellipse(50, 55, 32, 29)],
    [INK, pair(13, 52, 9, 10)],
    ['#fff', pair(12, 51, 3.5)],
    [INK, ellipse(50, 66, 5.5, 4)],
  ],
  frog: [
    background('#fef08a'),
    ['#4ade80', pair(18, 32, 13)],
    ['#4ade80', ellipse(50, 58, 34, 25)],
    ['#fff', pair(18, 31, 8)],
    [INK, pair(18, 32, 4.5)],
    ['#166534', 'M28 61Q50 82 72 61 50 74 28 61z'],
    ['#fda4af', pair(25, 60, 4, 3)],
  ],
  owl: [
    background('#a5f3fc'),
    ['#92603a', 'M20 18 44 30H56L80 18V58a30 28 0 0 1-60 0z'],
    ['#f3dcc0', ellipse(50, 72, 17, 12)],
    ['#fff', pair(14, 45, 13)],
    [INK, pair(13, 45, 6)],
    ['#f59e0b', 'M44 54h12l-6 11z'],
  ],
};
