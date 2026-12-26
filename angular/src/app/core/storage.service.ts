import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { EMPTY_SAVE, SaveData, parseSaveData } from './save-data';

export const STORAGE_KEY = 'game-center';
/** Last text that could not be read, kept in case someone wants to repair it. */
export const BACKUP_KEY = 'game-center.backup';

/**
 * The only access to localStorage. The data also lives in memory: when the device
 * refuses to save, the app keeps working until it is closed.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly state = signal<SaveData>(this.load());

  readonly data = this.state.asReadonly();

  update(change: (data: SaveData) => SaveData): void {
    this.state.update(change);
    this.write(STORAGE_KEY, JSON.stringify(this.state()));
  }

  private load(): SaveData {
    let raw: string | null = null;
    try {
      raw = this.window?.localStorage.getItem(STORAGE_KEY) ?? null;
    } catch {
      // Storage is disabled.
    }
    const data = parseSaveData(raw);
    if (!data && raw !== null) {
      this.write(BACKUP_KEY, raw);
    }
    return data ?? EMPTY_SAVE;
  }

  private write(key: string, value: string): void {
    try {
      this.window?.localStorage.setItem(key, value);
    } catch {
      // Storage is disabled or full.
    }
  }
}
