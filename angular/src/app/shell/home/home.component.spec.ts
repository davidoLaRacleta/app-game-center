import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { GAME_REGISTRY } from '../../core/game-registry';
import { createFakeGame } from '../../testing';
import { Home } from './home.component';

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let tiles: HTMLAnchorElement[];

  beforeEach(async () => {
    const games = [createFakeGame('one').definition, createFakeGame('two').definition];
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: GAME_REGISTRY, useValue: games }],
    });
    fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    document.body.append(fixture.nativeElement);
    tiles = Array.from(fixture.nativeElement.querySelectorAll('a.tile'));
  });

  const press = (key: string, init: KeyboardEventInit = {}) =>
    (document.activeElement ?? document.body).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }),
    );

  it('shows one tile per game, with its title, icon, color and link', () => {
    expect(tiles.map((tile) => tile.textContent?.trim())).toEqual(['Titre one', 'Titre two']);
    expect(tiles.map((tile) => tile.getAttribute('href'))).toEqual([
      '/play/one/first/easy',
      '/play/two/first/easy',
    ]);
    expect(tiles[0].querySelector('path')?.getAttribute('d')).toBe('M0 0h24v24z');
    expect(tiles[0].style.backgroundColor).toBe('rgb(18, 52, 86)');
  });

  it('moves between tiles with the arrows', () => {
    press('ArrowRight');
    expect(document.activeElement).toBe(tiles[0]);
    press('ArrowRight');
    expect(document.activeElement).toBe(tiles[1]);
    press('ArrowRight');
    expect(document.activeElement).toBe(tiles[0]);
    press('ArrowLeft');
    expect(document.activeElement).toBe(tiles[1]);
  });

  it.each(['Enter', ' '])('activates the focused tile once with "%s"', (key) => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    tiles[0].focus();
    press(key);
    press(key, { repeat: true });
    expect(navigate).toHaveBeenCalledTimes(1);
    expect(String(navigate.mock.calls[0][0])).toBe('/play/one/first/easy');
  });
});
