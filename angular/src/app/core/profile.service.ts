import { Injectable, computed, inject, signal } from '@angular/core';
import type { AvatarId } from './avatars';
import { DIFFICULTIES, Difficulty, GameDefinition } from './game.model';
import { Profile, Stars, cleanName, starsKey } from './save-data';
import { StorageService } from './storage.service';

/** Players, active player and their best results. */
@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly storage = inject(StorageService);
  /** Not saved: on a shared device, the app asks who is playing each time it opens. */
  private readonly activeId = signal<string | undefined>(undefined);

  readonly profiles = computed(() => this.storage.data().profiles);
  readonly active = computed(() => this.profiles().find(({ id }) => id === this.activeId()));

  select(id: string): void {
    this.activeId.set(id);
  }

  /** Creates a player and makes them active. Does nothing if the name is empty. */
  create(name: string, avatarId: AvatarId): void {
    const cleanedName = cleanName(name);
    if (!cleanedName) {
      return;
    }
    // Not crypto.randomUUID(): it does not exist over plain HTTP, as used on the local Wi-Fi.
    const id = String(Math.max(0, ...this.profiles().map((profile) => Number(profile.id))) + 1);
    const profile: Profile = { id, name: cleanedName, avatarId, stars: {} };
    this.storage.update((data) => ({ ...data, profiles: [...data.profiles, profile] }));
    this.select(id);
  }

  /** Deletes a player and their stars, for good. */
  remove(id: string): void {
    this.storage.update((data) => ({
      ...data,
      profiles: data.profiles.filter((profile) => profile.id !== id),
    }));
    // Ids are used again: the next player created must not become active by surprise.
    if (this.activeId() === id) {
      this.activeId.set(undefined);
    }
  }

  /** Deletes the stars of a player in every game, for good. */
  resetStars(id: string): void {
    this.storage.update((data) => ({
      ...data,
      profiles: data.profiles.map((profile) =>
        profile.id === id ? { ...profile, stars: {} } : profile,
      ),
    }));
  }

  /** Keeps the best result of the active player. */
  recordStars(gameId: string, modeId: string, difficulty: Difficulty, stars: Stars): void {
    const active = this.active();
    if (!active || stars <= this.stars(gameId, modeId, difficulty)) {
      return;
    }
    const updated: Profile = {
      ...active,
      stars: { ...active.stars, [starsKey(gameId, modeId, difficulty)]: stars },
    };
    this.storage.update((data) => ({
      ...data,
      profiles: data.profiles.map((profile) => (profile.id === active.id ? updated : profile)),
    }));
  }

  /** Best result of the active player, 0 if the level was never finished. */
  stars(gameId: string, modeId: string, difficulty: Difficulty): Stars | 0 {
    return this.active()?.stars[starsKey(gameId, modeId, difficulty)] ?? 0;
  }

  /** Stars of the active player in every mode and level of a game. */
  totalStars(game: GameDefinition): number {
    return game.modes
      .flatMap((mode) => DIFFICULTIES.map((level) => this.stars(game.id, mode.id, level)))
      .reduce<number>((total, stars) => total + stars, 0);
  }
}
