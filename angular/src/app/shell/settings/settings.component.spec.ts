import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AudioService } from '../../core/audio.service';
import { ProfileService } from '../../core/profile.service';
import { pressKey } from '../../testing';
import { Settings } from './settings.component';

describe('Settings', () => {
  let service: ProfileService;
  let audio: AudioService;
  let navigate: ReturnType<typeof vi.fn>;
  let fixture: ComponentFixture<Settings>;
  let element: HTMLElement;

  const buttons = () => Array.from(element.querySelectorAll('button'));
  const dialog = () => element.querySelector('dialog');
  async function press(label: string): Promise<void> {
    buttons()
      .find((button) => (button.ariaLabel ?? button.textContent?.trim()) === label)!
      .click();
    await fixture.whenStable();
  }
  async function pressInDialog(text: string): Promise<void> {
    Array.from(dialog()!.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === text)!
      .click();
    await fixture.whenStable();
  }

  beforeEach(async () => {
    localStorage.clear();
    // jsdom does not implement modal dialogs.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(ProfileService);
    audio = TestBed.inject(AudioService);
    navigate = vi.fn(async () => true);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockImplementation(navigate as never);

    service.create('Zoé', 'fox');
    service.recordStars('fake', 'first', 'easy', 3);
    service.recordStars('removed-game', 'first', 'easy', 2);
    service.create('Tom', 'dog');

    fixture = TestBed.createComponent(Settings);
    element = fixture.nativeElement;
    document.body.append(element);
    await fixture.whenStable();
  });

  it('shows every player, and offers a reset only to those who have stars', () => {
    expect(
      Array.from(element.querySelectorAll('.total'), (total) => total.textContent?.trim()),
    ).toEqual(['5', '0']);
    expect(buttons().filter(({ textContent }) => textContent?.includes('zéro'))).toHaveLength(1);
  });

  it('deletes the player after a confirmation that names them', async () => {
    await press('Supprimer Zoé');
    expect(dialog()?.open).toBe(true);
    expect(dialog()?.textContent).toContain('Supprimer Zoé et toutes ses étoiles\u00a0?');
    expect(service.profiles()).toHaveLength(2);
    await pressInDialog('Supprimer');
    expect(service.profiles().map(({ name }) => name)).toEqual(['Tom']);
    expect(dialog()).toBeNull();
  });

  it('resets the stars after a confirmation', async () => {
    await press('Remettre à zéro les étoiles de Zoé');
    expect(dialog()?.textContent).toContain('Remettre à zéro les étoiles de Zoé\u00a0?');
    await pressInDialog('Remettre à zéro');
    expect(service.profiles().map(({ stars }) => stars)).toEqual([{}, {}]);
    expect(service.profiles()).toHaveLength(2);
  });

  it('changes nothing after a cancel, which is the first choice', async () => {
    const before = service.profiles();
    await press('Supprimer Zoé');
    expect(dialog()!.querySelector('button')!.textContent?.trim()).toBe('Annuler');
    await pressInDialog('Annuler');
    expect(dialog()).toBeNull();
    expect(service.profiles()).toEqual(before);
  });

  it('closes the confirmation with Escape, then the settings', async () => {
    await press('Supprimer Zoé');
    pressKey('Escape');
    await fixture.whenStable();
    expect(dialog()).toBeNull();
    expect(service.profiles()).toHaveLength(2);
    expect(navigate).not.toHaveBeenCalled();
    pressKey('Escape');
    expect(navigate).toHaveBeenCalledWith(['/profiles']);
  });

  it('opens again at once after a cancel', async () => {
    await press('Supprimer Zoé');
    pressKey('Escape');
    // Before the screen is updated.
    await press('Supprimer Tom');
    expect(dialog()?.open).toBe(true);
    expect(dialog()?.textContent).toContain('Supprimer Tom');
  });

  it('keeps the arrows inside the confirmation', async () => {
    await press('Supprimer Zoé');
    const focused = [];
    for (let i = 0; i < 3; i++) {
      pressKey('ArrowRight');
      focused.push(document.activeElement?.textContent?.trim());
    }
    expect(focused).toEqual(['Annuler', 'Supprimer', 'Annuler']);
  });

  it('changes the volume, without turning the sound on', async () => {
    const slider = element.querySelector('input')!;
    expect(slider.value).toBe('100');
    audio.toggleMuted();
    slider.value = '40';
    slider.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(audio.volume()).toBe(0.4);
    expect(audio.muted()).toBe(true);
    expect(element.querySelector('output')?.textContent).toBe('40 %');
    await press('Remettre le son');
    expect(audio.muted()).toBe(false);
  });
});
