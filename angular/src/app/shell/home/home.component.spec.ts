import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { GAME_REGISTRY } from '../../core/game-registry';
import { ProfileService } from '../../core/profile.service';
import { createFakeGame, pressKey } from '../../testing';
import { Home } from './home.component';

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let profiles: ProfileService;
  let tiles: HTMLAnchorElement[];

  beforeEach(async () => {
    localStorage.clear();
    const games = [createFakeGame('one').definition, createFakeGame('two').definition];
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: GAME_REGISTRY, useValue: games }],
    });
    profiles = TestBed.inject(ProfileService);
    profiles.create('Zoé', 'fox');
    fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    document.body.append(fixture.nativeElement);
    tiles = Array.from(fixture.nativeElement.querySelectorAll('a.tile'));
  });

  it('shows one tile per game, with its title, icon, color and link', () => {
    expect(tiles.map((tile) => tile.textContent?.trim())).toEqual(['Titre one', 'Titre two']);
    expect(tiles.map((tile) => tile.getAttribute('href'))).toEqual(['/games/one', '/games/two']);
    expect(tiles[0].querySelector('path')?.getAttribute('d')).toBe('M0 0h24v24z');
    expect(tiles[0].style.backgroundColor).toBe('rgb(18, 52, 86)');
  });

  it('moves between the tiles and the player with the arrows', () => {
    const player = fixture.nativeElement.querySelector('a.player');
    const visited = ['ArrowRight', 'ArrowRight', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].map(
      (key) => {
        pressKey(key);
        return document.activeElement;
      },
    );
    expect(visited).toEqual([tiles[0], tiles[1], player, tiles[0], player]);
  });

  it.each(['Enter', ' '])('activates the focused tile once with "%s"', (key) => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    tiles[0].focus();
    pressKey(key);
    pressKey(key, { repeat: true });
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(String(navigate.mock.calls[0][0])).toBe('/games/one');
  });

  it('shows the total of the active player only', async () => {
    const totals = () => tiles.map((tile) => tile.querySelector('.total')!.textContent!.trim());
    const earned = () => tiles.map((tile) => tile.querySelector('.earned') !== null);
    expect(totals()).toEqual(['', '']);
    expect(earned()).toEqual([false, false]);

    profiles.recordStars('one', 'first', 'easy', 3);
    profiles.recordStars('one', 'second', 'medium', 2);
    await fixture.whenStable();
    expect(totals()).toEqual(['5', '']);
    expect(earned()).toEqual([true, false]);

    profiles.create('Tom', 'dog');
    await fixture.whenStable();
    expect(totals()).toEqual(['', '']);
  });

  it('shows the player in a link that changes player', () => {
    const player = fixture.nativeElement.querySelector('a.player') as HTMLAnchorElement;
    expect(player.getAttribute('href')).toBe('/profiles');
    expect(player.getAttribute('aria-label')).toContain('Zoé');
    expect(player.querySelector('app-avatar')).not.toBeNull();
  });
});
