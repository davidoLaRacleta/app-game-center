import { TestBed } from '@angular/core/testing';
import { AVATAR_IDS } from '../../core/avatars';
import { TEXTS } from '../../core/texts';
import { Avatar } from './avatar.component';

describe('Avatar', () => {
  it('offers at least 8 animals', () => {
    expect(new Set(AVATAR_IDS).size).toBeGreaterThanOrEqual(8);
  });

  it.each(AVATAR_IDS)('draws and names %s', async (avatarId) => {
    const fixture = TestBed.createComponent(Avatar);
    fixture.componentRef.setInput('avatarId', avatarId);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelectorAll('path').length).toBeGreaterThan(3);
    expect(TEXTS.avatars[avatarId]).toBeTruthy();
  });
});
