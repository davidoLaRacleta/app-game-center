import { TestBed } from '@angular/core/testing';
import { EMPTY_SAVE } from './save-data';
import { BACKUP_KEY, STORAGE_KEY, StorageService } from './storage.service';

describe('StorageService', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  const reopen = () => {
    TestBed.resetTestingModule();
    return TestBed.inject(StorageService);
  };
  const mute = (service: StorageService) => service.update((data) => ({ ...data, muted: true }));

  it('finds its data again after reopening', () => {
    mute(reopen());
    expect(reopen().data()).toEqual({ ...EMPTY_SAVE, muted: true });
  });

  it.each(['{broken', '{"version":99}'])('keeps a copy of %s before writing', (raw) => {
    localStorage.setItem(STORAGE_KEY, raw);
    const service = reopen();
    expect(service.data()).toEqual(EMPTY_SAVE);
    mute(service);
    expect(localStorage.getItem(BACKUP_KEY)).toBe(raw);
    expect(reopen().data().muted).toBe(true);
  });

  it.each(['getItem', 'setItem'] as const)('works in memory when %s fails', (method) => {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new DOMException('refused', 'QuotaExceededError');
    });
    const service = reopen();
    expect(service.data()).toEqual(EMPTY_SAVE);
    mute(service);
    expect(service.data().muted).toBe(true);
  });
});
