import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { createFakeGame } from '../testing';
import { GAME_REGISTRY } from './game-registry';
import { HELD_BY_PARENT } from './guards';
import { ProfileService } from './profile.service';

@Component({ template: '' })
class Blank {}

describe('guards', () => {
  beforeEach(() => {
    localStorage.clear();
    const single = createFakeGame('single').definition;
    const games = [
      createFakeGame('fake').definition,
      { ...single, modes: single.modes.slice(0, 1) },
    ];
    TestBed.configureTestingModule({
      providers: [
        { provide: GAME_REGISTRY, useValue: games },
        // The components are not what is tested here.
        provideRouter(
          routes.map((route) => (route.component ? { ...route, component: Blank } : route)),
        ),
      ],
    });
  });

  async function urlAfterOpening(url: string): Promise<string> {
    await RouterTestingHarness.create(url);
    return TestBed.inject(Router).url;
  }

  it.each([
    '/',
    '/games/fake',
    '/games/single',
    '/games/fake/first',
    '/play/fake/first/easy',
    '/x',
  ])('asks who is playing before opening %s', async (url) =>
    expect(await urlAfterOpening(url)).toBe('/profiles'),
  );

  it('opens the settings only for the button that parents hold', async () => {
    expect(await urlAfterOpening('/settings')).toBe('/profiles');
    const router = TestBed.inject(Router);
    await router.navigate(['/settings'], { info: 'something else' });
    expect(router.url).toBe('/profiles');
    await router.navigate(['/settings'], { info: HELD_BY_PARENT });
    expect(router.url).toBe('/settings');
  });

  describe('with a player', () => {
    beforeEach(() => TestBed.inject(ProfileService).create('Zoé', 'cat'));

    it.each([
      '/',
      '/profiles',
      '/profiles/new',
      '/games/fake',
      '/games/fake/second',
      '/play/fake/second/easy',
      '/play/fake/second/medium',
      '/play/fake/second/hard',
    ])('opens %s', async (url) => expect(await urlAfterOpening(url)).toBe(url));

    it.each([
      '/games/unknown',
      '/games/unknown/first',
      '/games/fake/unknown',
      '/play/unknown/first/easy',
      '/play/fake/unknown/easy',
      '/play/fake/first/unknown',
      '/unknown',
    ])('goes home from %s', async (url) => expect(await urlAfterOpening(url)).toBe('/'));

    it('skips the choice of the mode when there is only one', async () => {
      expect(await urlAfterOpening('/games/single')).toBe('/games/single/first');
    });
  });
});
