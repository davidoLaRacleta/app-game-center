import Phaser from 'phaser';
import type { Team } from '../logic/teams';
import {
  FLORETS,
  drawAubergine,
  drawBroccoliStem,
  drawChick,
  drawCrack,
  drawDizzyFace,
  drawEggBottom,
  drawEggTop,
  drawFloret,
  drawHappyFace,
  drawLimbs,
  drawPea,
  drawSausageBottom,
  drawSausageTop,
  drawSleeve,
  drawSpring,
  drawTomato,
} from './food-drawings';

/** Runners that the player can choose. */
export const FOODS = ['sausage', 'broccoli', 'egg'] as const;
export type Food = (typeof FOODS)[number];

const STEP_MS = 340;

/** Goes up fast at the beginning of the joke, and back down at its end. */
function outAndBack(progress: number, outUntil = 0.25, backFrom = 0.8): number {
  const out = Phaser.Math.Clamp(progress / outUntil, 0, 1);
  const back = Phaser.Math.Clamp((1 - progress) / (1 - backFrom), 0, 1);
  return Phaser.Math.Easing.Sine.Out(Math.min(out, back));
}

/** A character on two legs. Every pose is a function of time, so that a pause is exact. */
abstract class Character {
  readonly root: Phaser.GameObjects.Container;
  protected readonly body: Phaser.GameObjects.Container;
  private readonly limbs: Phaser.GameObjects.Graphics;

  constructor(
    protected readonly scene: Phaser.Scene,
    private readonly shoeColor: number,
    private readonly armX: number,
    private readonly sleeveColor?: number,
  ) {
    this.limbs = scene.add.graphics();
    this.body = scene.add.container();
    const shadow = scene.add.graphics().fillStyle(0x000000, 0.18).fillEllipse(0, 50, 72, 16);
    this.root = scene.add.container(0, 0, [shadow, this.limbs, this.body]);
  }

  /** Lying without a move, for the reduced motion. */
  get isLying(): boolean {
    return !this.limbs.visible;
  }

  place(x: number, y: number, size: number): void {
    this.root.setPosition(x, y).setScale(size / 100);
  }

  /** Legs swing, unless motion is reduced: then the field alone shows the run. */
  run(ms: number, isAnimated: boolean): void {
    const swing = isAnimated ? Math.sin((ms / STEP_MS) * Math.PI * 2) : 0;
    this.stand(swing, isAnimated ? -Math.abs(swing) * 4 : 0);
  }

  /** Jumps with both arms up. */
  celebrate(progress: number, isAnimated: boolean): void {
    const jump = isAnimated ? Math.abs(Math.sin(progress * Math.PI * 5)) * 26 : 0;
    this.stand(0, -jump, true);
  }

  destroy(): void {
    this.root.destroy();
  }

  protected stand(swing: number, bodyY: number, areArmsUp = false): void {
    this.body.setPosition(0, bodyY).setAngle(0);
    const legs = [-1, 1].map(
      (side) =>
        [side * 12, bodyY + 28, side * 13, bodyY + 47 - Math.max(0, side * swing) * 12] as const,
    );
    const arms = [-1, 1].map((side) => {
      const reach = areArmsUp ? -34 : 10 + side * swing * 9;
      return [side * this.armX, bodyY + 4, side * (this.armX + 14), bodyY + reach] as const;
    });
    this.limbs.setVisible(true).clear();
    drawLimbs(this.limbs, arms);
    if (this.sleeveColor !== undefined) {
      for (const arm of arms) {
        drawSleeve(this.limbs, arm, this.sleeveColor);
      }
    }
    drawLimbs(this.limbs, legs, this.shoeColor);
  }

  /** Lies on the ground, without limbs: they would point anywhere. */
  protected lie(): void {
    this.limbs.setVisible(false);
    this.body.setPosition(0, 16).setAngle(-90);
  }
}

/** A runner of the player, with its own joke. */
export class FoodView extends Character {
  private readonly happy: Phaser.GameObjects.Graphics;
  private readonly dizzy: Phaser.GameObjects.Graphics;
  private readonly showJoke: (amount: number, progress: number) => void;

  constructor(
    scene: Phaser.Scene,
    readonly food: Food,
  ) {
    super(scene, { sausage: 0x2563eb, broccoli: 0xdc2626, egg: 0x7c3aed }[food], 24);
    const faceY = { sausage: -24, broccoli: -1, egg: 9 }[food];
    this.happy = scene.add.graphics();
    drawHappyFace(this.happy, faceY);
    this.dizzy = scene.add.graphics().setVisible(false);
    drawDizzyFace(this.dizzy, faceY);
    this.showJoke = {
      sausage: () => this.buildSausage(),
      broccoli: () => this.buildBroccoli(),
      egg: () => this.buildEgg(),
    }[food]();
    this.showJoke(0, 0);
  }

  override run(ms: number, isAnimated: boolean): void {
    this.setDizzy(false);
    super.run(ms, isAnimated);
  }

  override celebrate(progress: number, isAnimated: boolean): void {
    this.setDizzy(false);
    super.celebrate(progress, isAnimated);
  }

  /** The joke of a tackle, from 0 to 1. With reduced motion, a single picture of it. */
  fall(progress: number, isAnimated: boolean): void {
    this.setDizzy(true);
    if (isAnimated) {
      this.stand(0, 0, true);
      this.body.setAngle(Math.sin(progress * Math.PI * 8) * 6 * (1 - progress));
      this.showJoke(outAndBack(progress), progress);
    } else {
      this.lie();
      this.showJoke(1, 0.5);
    }
  }

  private setDizzy(isDizzy: boolean): void {
    if (!isDizzy && this.dizzy.visible) {
      this.showJoke(0, 0);
    }
    this.dizzy.setVisible(isDizzy);
    this.happy.setVisible(!isDizzy);
  }

  private part(draw: (g: Phaser.GameObjects.Graphics) => void): Phaser.GameObjects.Graphics {
    const graphics = this.scene.add.graphics();
    draw(graphics);
    return graphics;
  }

  /** Cut in two halves that bounce on a spring. */
  private buildSausage(): (amount: number, progress: number) => void {
    const spring = this.scene.add.graphics();
    const top = this.scene.add.container(0, 0, [this.part(drawSausageTop), this.happy, this.dizzy]);
    this.body.add([spring, this.part(drawSausageBottom), top]);
    return (amount, progress) => {
      const height = amount * (48 + 26 * Math.cos(progress * Math.PI * 9));
      top.y = -height;
      spring.setVisible(amount > 0);
      drawSpring(spring, height);
    };
  }

  /** Loses its florets, which come back. */
  private buildBroccoli(): (amount: number) => void {
    const florets = FLORETS.map(({ size }) => this.part((g) => drawFloret(g, size)));
    this.body.add([this.part(drawBroccoliStem), ...florets, this.happy, this.dizzy]);
    return (amount) =>
      florets.forEach((floret, index) => {
        const { x, y } = FLORETS[index];
        const angle = Math.PI * (1 + (index + 0.5) / FLORETS.length);
        const distance = amount * (62 + (index % 3) * 14);
        floret.setPosition(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance);
        floret.setAngle(amount * 300 * (index % 2 ? 1 : -1));
      });
  }

  /** Cracks, and a chick comes out with a piece of shell on its head. */
  private buildEgg(): (amount: number) => void {
    const chick = this.part(drawChick);
    const top = this.part(drawEggTop);
    const crack = this.part(drawCrack);
    this.body.add([chick, top, this.part(drawEggBottom), crack, this.happy, this.dizzy]);
    return (amount) => {
      chick.y = -4 - amount * 42;
      top.y = -amount * 60;
      top.setAngle(amount * 10);
      crack.setVisible(amount > 0);
    };
  }
}

/** A defender. The big one only wants the runner who has the ball. */
export class DefenderView extends Character {
  constructor(scene: Phaser.Scene, id: number, isBig: boolean, team: Team) {
    super(scene, 0x1f2937, isBig ? 40 : 34, team.shirt);
    const graphics = scene.add.graphics();
    (isBig ? drawAubergine : id % 2 ? drawTomato : drawPea)(graphics, team);
    this.body.add(graphics);
  }
}
