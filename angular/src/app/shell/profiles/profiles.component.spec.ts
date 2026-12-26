import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { AVATAR_IDS } from '../../core/avatars';
import { HELD_BY_PARENT } from '../../core/guards';
import { ProfileService } from '../../core/profile.service';
import { pressKey } from '../../testing';
import { NewProfile } from './new-profile.component';
import { Profiles } from './profiles.component';

describe('profile screens', () => {
  let service: ProfileService;
  let navigate: ReturnType<typeof vi.fn>;
  let fixture: ComponentFixture<unknown>;
  let element: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(ProfileService);
    navigate = vi.fn(async () => true);
    vi.spyOn(TestBed.inject(Router), 'navigate').mockImplementation(navigate as never);
  });

  async function open(component: typeof Profiles | typeof NewProfile): Promise<void> {
    fixture = TestBed.createComponent<unknown>(component);
    element = fixture.nativeElement;
    document.body.append(element);
    await fixture.whenStable();
  }

  describe('Profiles', () => {
    it('only offers to create a player at first', async () => {
      await open(Profiles);
      const actions = element.querySelectorAll('.tiles a, .tiles button');
      expect(actions).toHaveLength(1);
      expect(actions[0].getAttribute('href')).toBe('/profiles/new');
    });

    it('shows one card per player and starts with the chosen one', async () => {
      service.create('Zoé', 'fox');
      service.create('Tom', 'dog');
      await open(Profiles);
      const cards = element.querySelectorAll<HTMLElement>('.profile');
      expect(Array.from(cards, (card) => card.textContent?.trim())).toEqual(['Zoé', 'Tom']);
      cards[0].click();
      expect(service.active()?.name).toBe('Zoé');
      expect(navigate).toHaveBeenCalledWith(['/']);
    });
  });

  it('opens the settings when the button is held', async () => {
    await open(Profiles);
    vi.useFakeTimers();
    const button = element.querySelector('app-hold-button button')!;
    button.dispatchEvent(new Event('pointerdown'));
    vi.advanceTimersByTime(3000);
    vi.useRealTimers();
    expect(navigate).toHaveBeenCalledWith(['/settings'], { info: HELD_BY_PARENT });
  });

  describe('NewProfile', () => {
    const type = async (name: string) => {
      const field = element.querySelector<HTMLInputElement>('.name')!;
      field.value = name;
      field.dispatchEvent(new Event('input'));
      await fixture.whenStable();
    };
    const button = () => element.querySelector<HTMLButtonElement>('.create')!;
    const submit = () =>
      element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    const radios = () => Array.from(element.querySelectorAll<HTMLInputElement>('[type=radio]'));

    it('creates the player once and goes home', async () => {
      await open(NewProfile);
      expect(radios()).toHaveLength(AVATAR_IDS.length);
      radios()[7].click();
      await type(' Zoé ');
      expect(button().disabled).toBe(false);
      button().click();
      submit();
      expect(service.profiles()).toHaveLength(1);
      expect(service.active()).toMatchObject({ name: 'Zoé', avatarId: 'owl' });
      expect(navigate).toHaveBeenCalledWith(['/']);
    });

    it('cannot create a player without a name', async () => {
      await open(NewProfile);
      expect(button().disabled).toBe(true);
      await type('   ');
      expect(button().disabled).toBe(true);
      submit();
      expect(service.profiles()).toEqual([]);
    });

    it('gives up with the button or Escape', async () => {
      await open(NewProfile);
      await type('Zoé');
      expect(element.querySelector('.corner-left')!.getAttribute('href')).toBe('/profiles');
      pressKey('Escape');
      expect(navigate).toHaveBeenCalledWith(['/profiles']);
      expect(service.profiles()).toEqual([]);
    });

    it('selects the first animal that nobody uses', async () => {
      service.create('Zoé', 'cat');
      service.create('Tom', 'rabbit');
      await open(NewProfile);
      expect(radios().find(({ checked }) => checked)?.value).toBe('dog');
    });
  });
});
