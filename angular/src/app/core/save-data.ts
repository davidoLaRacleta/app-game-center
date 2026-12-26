import { AVATAR_IDS, AvatarId } from './avatars';
import { DIFFICULTIES, Difficulty, GameResult } from './game.model';

export type Stars = GameResult['stars'];

export interface Profile {
  readonly id: string;
  readonly name: string;
  readonly avatarId: AvatarId;
  /** Best result of each finished level. The keys come from starsKey(). */
  readonly stars: Readonly<Record<string, Stars>>;
}

export interface SaveData {
  readonly version: 1;
  /** Shared by every player of the device. */
  readonly muted: boolean;
  /** From MIN_VOLUME to 1. Also shared by every player. */
  readonly volume: number;
  readonly profiles: readonly Profile[];
}

/** Never silent: that is what the sound button is for. */
export const MIN_VOLUME = 0.1;
export const EMPTY_SAVE: SaveData = { version: 1, muted: false, volume: 1, profiles: [] };
export const MAX_NAME_LENGTH = 12;

export function starsKey(gameId: string, modeId: string, difficulty: Difficulty): string {
  return `${gameId}/${modeId}/${difficulty}`;
}

/** Removes useless spaces and limits the length. An empty result is not a valid name. */
export function cleanName(name: string): string {
  return [...name.trim().replace(/\s+/g, ' ')].slice(0, MAX_NAME_LENGTH).join('').trim();
}

/**
 * Reads the saved text. Invalid profiles and results are left out, so that one damaged
 * element does not lose the others. Returns undefined when nothing can be read.
 */
export function parseSaveData(raw: string | null): SaveData | undefined {
  if (raw === null) {
    return EMPTY_SAVE;
  }
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return undefined;
  }
  if (!isRecord(data) || data['version'] !== 1) {
    return undefined;
  }

  const profiles = new Map<string, Profile>();
  for (const value of Array.isArray(data['profiles']) ? data['profiles'] : []) {
    const profile = parseProfile(value);
    if (profile && !profiles.has(profile.id)) {
      profiles.set(profile.id, profile);
    }
  }
  return {
    version: 1,
    muted: data['muted'] === true,
    volume: parseVolume(data['volume']),
    profiles: [...profiles.values()],
  };
}

/** The first saves had no volume: they were played at the highest one. */
function parseVolume(value: unknown): number {
  return typeof value === 'number' && value >= MIN_VOLUME && value <= 1 ? value : 1;
}

function parseProfile(value: unknown): Profile | undefined {
  if (!isRecord(value)) {
    return undefined;
  }
  const { id, name, avatarId, stars } = value as Partial<Record<keyof Profile, unknown>>;
  if (typeof id !== 'string' || !/^\d{1,9}$/.test(id) || typeof name !== 'string') {
    return undefined;
  }
  const cleanedName = cleanName(name);
  if (!cleanedName) {
    return undefined;
  }
  return {
    id,
    name: cleanedName,
    // Losing stars because of a drawing would be unfair.
    avatarId: AVATAR_IDS.find((known) => known === avatarId) ?? AVATAR_IDS[0],
    stars: parseStars(stars),
  };
}

function parseStars(value: unknown): Record<string, Stars> {
  const entries = isRecord(value) ? Object.entries(value) : [];
  return Object.fromEntries(
    entries.filter((entry): entry is [string, Stars] => {
      const [key, stars] = entry;
      const [gameId, modeId, difficulty, ...rest] = key.split('/');
      return (
        !!gameId &&
        !!modeId &&
        DIFFICULTIES.some((known) => known === difficulty) &&
        rest.length === 0 &&
        (stars === 1 || stars === 2 || stars === 3)
      );
    }),
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
