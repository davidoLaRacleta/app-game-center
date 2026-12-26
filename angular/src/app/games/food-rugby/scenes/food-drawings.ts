import Phaser from 'phaser';
import type { Team } from '../logic/teams';

type Graphics = Phaser.GameObjects.Graphics;

/**
 * Drawings fit a box of 100 x 100 whose center is (0, 0). The feet touch y = 50. Each part
 * that moves alone has its own function.
 */
const OUTLINE = 0x3b2a1a;
const LINE = 3;

export const LEMON = 0xfacc15;

function ellipse(g: Graphics, color: number, x: number, y: number, w: number, h: number): void {
  g.fillStyle(color).fillEllipse(x, y, w, h);
  g.lineStyle(LINE, OUTLINE).strokeEllipse(x, y, w, h);
}

function eyes(g: Graphics, y: number, gap: number): void {
  for (const side of [-1, 1]) {
    g.fillStyle(0xffffff).fillCircle(side * gap, y, 8);
    g.lineStyle(2, OUTLINE).strokeCircle(side * gap, y, 8);
    g.fillStyle(0x111111).fillCircle(side * gap, y + 1, 4);
    g.fillStyle(0xffffff).fillCircle(side * gap + 1.5, y - 0.5, 1.5);
  }
}

export function drawHappyFace(g: Graphics, y: number): void {
  eyes(g, y, 10);
  g.fillStyle(0x7f1d1d)
    .slice(0, y + 11, 8, 0, Math.PI)
    .fillPath();
  g.fillStyle(0xfca5a5, 0.8)
    .fillCircle(-20, y + 10, 4)
    .fillCircle(20, y + 10, 4);
}

/** Crossed eyes and a wavy mouth, during the jokes. */
export function drawDizzyFace(g: Graphics, y: number): void {
  g.lineStyle(LINE, OUTLINE);
  for (const side of [-1, 1]) {
    const x = side * 10;
    g.lineBetween(x - 5, y - 5, x + 5, y + 5).lineBetween(x - 5, y + 5, x + 5, y - 5);
  }
  g.fillStyle(0x7f1d1d).fillEllipse(0, y + 14, 10, 9);
}

function angryFace(g: Graphics, y: number, gap: number): void {
  eyes(g, y, gap);
  g.lineStyle(5, OUTLINE);
  for (const side of [-1, 1]) {
    g.lineBetween(side * (gap + 9), y - 14, side * (gap - 6), y - 7);
  }
  g.lineStyle(LINE + 1, OUTLINE);
  g.beginPath()
    .arc(0, y + 21, 9, Math.PI * 1.15, Math.PI * 1.85)
    .strokePath();
}

const SAUSAGE = 0xd9643a;

/** A half of the sausage: rounded on one side, open where it is cut. */
function sausageHalf(g: Graphics, end: number): void {
  const radius = 26;
  const middle = end - Math.sign(end) * radius;
  const points = [new Phaser.Math.Vector2(radius, 0)];
  for (let i = 0; i <= 20; i++) {
    const angle = (Math.PI * i) / 20;
    points.push(
      new Phaser.Math.Vector2(
        radius * Math.cos(angle),
        middle + Math.sign(end) * radius * Math.sin(angle),
      ),
    );
  }
  points.push(new Phaser.Math.Vector2(-radius, 0));
  g.fillStyle(SAUSAGE).fillPoints(points, true);
  g.lineStyle(LINE, OUTLINE).strokePoints(points, false);
}

/** Upper half, above y = 0, with the face. */
export function drawSausageTop(g: Graphics): void {
  g.fillStyle(0x9a3b1c).fillTriangle(-7, -56, 7, -56, 0, -45);
  sausageHalf(g, -49);
  g.fillStyle(0xf6a27c).fillEllipse(-15, -32, 7, 18);
}

export function drawSausageBottom(g: Graphics): void {
  sausageHalf(g, 36);
  g.lineStyle(4, 0x9a3b1c).lineBetween(-14, 12, -2, 20).lineBetween(2, 10, 14, 18);
}

/** A spring from y = 0 up to y = -height. */
export function drawSpring(g: Graphics, height: number): void {
  const coils = 6;
  g.clear().lineStyle(5, 0x64748b).beginPath().moveTo(-16, 0);
  for (let i = 1; i <= coils; i++) {
    g.lineTo(i % 2 ? 16 : -16, (-height * i) / coils);
  }
  g.strokePath();
}

export function drawBroccoliStem(g: Graphics): void {
  g.fillStyle(0xa3d977).fillRoundedRect(-24, -22, 48, 58, 16);
  g.lineStyle(LINE, OUTLINE).strokeRoundedRect(-24, -22, 48, 58, 16);
  g.fillStyle(0xd9f2b8).fillEllipse(-15, 18, 6, 18);
}

/** Centers and sizes of the florets, from back to front. */
export const FLORETS = [
  { x: -16, y: -40, size: 32 },
  { x: 16, y: -40, size: 32 },
  { x: 0, y: -46, size: 34 },
  { x: -29, y: -25, size: 28 },
  { x: 29, y: -25, size: 28 },
  { x: -10, y: -27, size: 26 },
  { x: 11, y: -27, size: 26 },
] as const;

export function drawFloret(g: Graphics, size: number): void {
  ellipse(g, 0x2f8f3e, 0, 0, size, size);
  g.fillStyle(0x5dbb63)
    .fillCircle(-size * 0.15, -size * 0.15, size * 0.13)
    .fillCircle(size * 0.14, -size * 0.05, size * 0.09);
}

const SHELL = 0xfff3dc;
/** Broken edge of the shell, from left to right. */
const CRACK = [
  [-33, -4],
  [-22, -12],
  [-12, -1],
  [-1, -12],
  [10, -1],
  [21, -12],
  [33, -4],
];

function shellHalf(g: Graphics, direction: -1 | 1): void {
  const points = CRACK.map(([x, y]) => new Phaser.Math.Vector2(x, y));
  // The narrow end of the egg is at the top.
  const height = direction < 0 ? 47 : 39;
  const steps = 24;
  for (let i = 0; i <= steps; i++) {
    const angle = (Math.PI * i) / steps;
    points.push(
      new Phaser.Math.Vector2(33 * Math.cos(angle), -4 + direction * height * Math.sin(angle)),
    );
  }
  g.fillStyle(SHELL).fillPoints(points, true);
  // Goes a little further than the edge, so that both outlines meet.
  const outline = points.slice(CRACK.length - 1);
  const overlap = new Phaser.Math.Vector2(0, -direction * 2);
  outline.unshift(outline[0].clone().add(overlap));
  outline.push(outline.at(-1)!.clone().add(overlap));
  g.lineStyle(LINE, OUTLINE).strokePoints(outline, false);
}

export function drawEggTop(g: Graphics): void {
  shellHalf(g, -1);
  g.fillStyle(0xffffff).fillEllipse(-14, -34, 9, 14);
}

export function drawEggBottom(g: Graphics): void {
  shellHalf(g, 1);
}

export function drawCrack(g: Graphics): void {
  g.lineStyle(LINE, OUTLINE).strokePoints(
    CRACK.map(([x, y]) => new Phaser.Math.Vector2(x, y)),
    false,
  );
}

export function drawChick(g: Graphics): void {
  ellipse(g, 0xfde047, 0, 0, 42, 42);
  g.fillStyle(0x111111).fillCircle(-8, -4, 3.5).fillCircle(8, -4, 3.5);
  g.fillStyle(0xf97316).fillTriangle(-6, 2, 6, 2, 0, 11);
}

/** Body of a defender: an ellipse centered on x = 0. */
interface Body {
  y: number;
  width: number;
  height: number;
}

/** Slice of a body between two heights, as a closed outline. */
function sliceOf({ y, width, height }: Body, top: number, bottom: number): Phaser.Math.Vector2[] {
  const steps = 14;
  const side = (direction: -1 | 1) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const at = top + ((bottom - top) * i) / steps;
      const ratio = Math.min(Math.abs(at - y) / (height / 2), 1);
      return new Phaser.Math.Vector2((direction * width * Math.sqrt(1 - ratio ** 2)) / 2, at);
    });
  return [...side(1), ...side(-1).reverse()];
}

/** Shirt on the lower part of a body, with a collar and a stripe. */
function drawShirt(g: Graphics, body: Body, top: number, { shirt, trim }: Team): void {
  const bottom = body.y + body.height / 2;
  const shape = sliceOf(body, top, bottom);
  const stripe = top + (bottom - top) * 0.5;
  g.fillStyle(shirt).fillPoints(shape, true);
  g.fillStyle(trim)
    .fillPoints(sliceOf(body, stripe, stripe + 6), true)
    .fillTriangle(-13, top, 13, top, 0, top + 11);
  g.lineStyle(LINE, OUTLINE).strokePoints(shape, true, true);
}

/** Headband in three colors, knotted on the side. */
function drawHeadband(g: Graphics, body: Body, top: number, { headband }: Team): void {
  const height = 10;
  const shape = sliceOf(body, top, top + height);
  const edge = Math.max(...shape.map(({ x }) => x));
  g.fillStyle(headband[2]).lineStyle(2, OUTLINE);
  for (const end of [-7, 9]) {
    const y = top + height / 2;
    g.fillTriangle(edge - 3, y, edge + 15, y + end - 4, edge + 13, y + end + 5);
    g.strokeTriangle(edge - 3, y, edge + 15, y + end - 4, edge + 13, y + end + 5);
  }
  g.fillStyle(headband[0]).fillPoints(shape, true);
  g.fillStyle(headband[2]).fillPoints(
    shape.map(({ x, y }) => new Phaser.Math.Vector2(Math.max(x, 0), y)),
    true,
  );
  g.fillStyle(headband[1]).fillRect(-edge / 3, top, (edge * 2) / 3, height);
  g.lineStyle(LINE, OUTLINE).strokePoints(shape, true, true);
}

export function drawTomato(g: Graphics, team: Team): void {
  const body = { y: -7, width: 86, height: 88 };
  ellipse(g, 0xe11d2e, 0, body.y, body.width, body.height);
  g.fillStyle(0x2f8f3e)
    .fillTriangle(-24, -52, 0, -42, -4, -60)
    .fillTriangle(24, -52, 0, -42, 4, -60)
    .fillTriangle(-10, -50, 10, -50, 0, -36);
  drawShirt(g, body, 9, team);
  drawHeadband(g, body, -39, team);
  angryFace(g, -13, 14);
}

export function drawPea(g: Graphics, team: Team): void {
  const body = { y: -5, width: 78, height: 84 };
  g.lineStyle(5, 0x4d7c0f)
    .beginPath()
    .arc(8, -48, 9, Math.PI, Math.PI * 1.7)
    .strokePath();
  ellipse(g, 0x9bd12f, 0, body.y, body.width, body.height);
  drawShirt(g, body, 9, team);
  drawHeadband(g, body, -39, team);
  angryFace(g, -13, 13);
}

/** Wider and taller than the box: it has to look dangerous. */
export function drawAubergine(g: Graphics, team: Team): void {
  const body = { y: -18, width: 94, height: 116 };
  ellipse(g, 0x6b21a8, 0, body.y, body.width, body.height);
  g.fillStyle(0x2f8f3e)
    .fillRoundedRect(-6, -92, 12, 20, 5)
    .fillTriangle(-32, -66, 0, -78, -10, -54)
    .fillTriangle(32, -66, 0, -78, 10, -54)
    .fillTriangle(-16, -74, 16, -74, 0, -50);
  drawShirt(g, body, 1, team);
  drawHeadband(g, body, -54, team);
  angryFace(g, -24, 15);
}

/** The ball. Its size does not depend on the box of the characters. */
export function drawLemon(g: Graphics, size: number, isFilled = true): void {
  const [w, h] = [size, size * 0.68];
  if (isFilled) {
    g.fillStyle(LEMON)
      .fillEllipse(0, 0, w * 0.86, h)
      .fillEllipse(-w * 0.42, 0, w * 0.2, h * 0.36)
      .fillEllipse(w * 0.42, 0, w * 0.2, h * 0.36);
    g.fillStyle(0xfef9c3).fillEllipse(-w * 0.14, -h * 0.2, w * 0.26, h * 0.18);
  } else {
    g.fillStyle(0x14532d, 0.35).fillEllipse(0, 0, w * 0.86, h);
  }
  g.lineStyle(Math.max(2, size * 0.06), isFilled ? OUTLINE : 0xffffff).strokeEllipse(
    0,
    0,
    w * 0.86,
    h,
  );
}

/** Upper part of an arm, on top of it. */
export function drawSleeve(
  g: Graphics,
  [x1, y1, x2, y2]: readonly [number, number, number, number],
  color: number,
): void {
  const [x, y] = [x1 + (x2 - x1) * 0.6, y1 + (y2 - y1) * 0.6];
  g.lineStyle(14, OUTLINE).lineBetween(x1, y1, x, y);
  g.lineStyle(9, color).lineBetween(x1, y1, x, y);
}

/** Two arms or legs as thick lines, from their joints to their ends. */
export function drawLimbs(
  g: Graphics,
  limbs: readonly (readonly [number, number, number, number])[],
  footColor?: number,
): void {
  for (const [x1, y1, x2, y2] of limbs) {
    g.lineStyle(6, OUTLINE).lineBetween(x1, y1, x2, y2);
    g.fillStyle(footColor ?? OUTLINE);
    if (footColor === undefined) {
      g.fillCircle(x2, y2, 4.5);
    } else {
      g.fillEllipse(x2, y2, 17, 10);
    }
  }
}
