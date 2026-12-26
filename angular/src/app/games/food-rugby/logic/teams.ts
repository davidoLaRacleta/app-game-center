import type { Random } from '../../shared/random';

/** Colors of the team that defends. There is no emblem: they belong to the federations. */
export interface Team {
  readonly id: string;
  readonly shirt: number;
  /** Collar and stripe of the shirt. */
  readonly trim: number;
  /** From left to right. */
  readonly headband: readonly [number, number, number];
}

const WHITE = 0xffffff;

export const TEAMS: readonly Team[] = [
  { id: 'france', shirt: 0x2546b0, trim: 0xe1000f, headband: [0x2546b0, WHITE, 0xe1000f] },
  { id: 'new-zealand', shirt: 0x18181b, trim: WHITE, headband: [0x18181b, WHITE, 0x18181b] },
  { id: 'south-africa', shirt: 0x075e36, trim: 0xffb81c, headband: [0x075e36, 0xffb81c, 0x075e36] },
  { id: 'australia', shirt: 0xffb81c, trim: 0x075e36, headband: [0xffb81c, 0x075e36, 0xffb81c] },
  { id: 'england', shirt: WHITE, trim: 0xce1124, headband: [WHITE, 0xce1124, WHITE] },
  { id: 'wales', shirt: 0xc8102e, trim: WHITE, headband: [0xc8102e, WHITE, 0x00843d] },
  { id: 'scotland', shirt: 0x15224d, trim: 0x7db8f0, headband: [0x15224d, WHITE, 0x15224d] },
  { id: 'ireland', shirt: 0x12a150, trim: WHITE, headband: [0x12a150, WHITE, 0xff883e] },
  { id: 'italy', shirt: 0x3d9be9, trim: WHITE, headband: [0x009246, WHITE, 0xce2b37] },
];

export function pickTeam(random: Random): Team {
  return TEAMS[Math.floor(random() * TEAMS.length)];
}
