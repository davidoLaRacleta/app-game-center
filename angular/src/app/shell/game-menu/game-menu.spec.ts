import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { GAME_REGISTRY } from '../../core/game-registry';
import { ProfileService } from '../../core/profile.service';
import { createFakeGame, pressKey } from '../../testing';
import { LevelMenu } from './level-menu.component';
import { ModeMenu } from './mode-menu.component';

describe('game menus', () => {
  let element: HTMLElement;
  const hrefs = () =>
    Array.from(element.querySelectorAll('a.tile'), (tile) => tile.getAttribute('href'));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: GAME_REGISTRY, useValue: [createFakeGame().definition] },
      ],
    });
  });

  async function open(
    component: typeof ModeMenu | typeof LevelMenu,
    inputs: Record<string, string>,
  ): Promise<void> {
    const fixture: ComponentFixture<unknown> = TestBed.createComponent<unknown>(component);
    for (const [name, value] of Object.entries(inputs)) {
      fixture.componentRef.setInput(name, value);
    }
    element = fixture.nativeElement;
    await fixture.whenStable();
  }

  function expectWayHome(): void {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    expect(element.querySelector('a.corner-left')!.getAttribute('href')).toBe('/');
    pressKey('Escape');
    expect(navigate).toHaveBeenCalledWith(['/']);
  }

  it('offers every mode, then the way home', async () => {
    await open(ModeMenu, { gameId: 'fake' });
    expect(hrefs()).toEqual(['/games/fake/first', '/games/fake/second']);
    expectWayHome();
  });

  it('offers the three levels with the stars of this mode, then the way home', async () => {
    const profiles = TestBed.inject(ProfileService);
    profiles.create('Zoé', 'cat');
    profiles.recordStars('fake', 'second', 'medium', 2);
    profiles.recordStars('fake', 'first', 'hard', 3);
    await open(LevelMenu, { gameId: 'fake', modeId: 'second' });

    expect(hrefs()).toEqual([
      '/play/fake/second/easy',
      '/play/fake/second/medium',
      '/play/fake/second/hard',
    ]);
    const rows = Array.from(element.querySelectorAll('app-stars'));
    expect(rows.map((row) => row.querySelectorAll('.earned').length)).toEqual([0, 2, 0]);
    expect(rows[1].getAttribute('aria-label')).toBe('2 étoiles sur 3');
    expectWayHome();
  });
});
