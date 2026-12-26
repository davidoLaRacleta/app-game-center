import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { createFakeGame } from '../testing';
import { GAME_REGISTRY } from './game-registry';
import { playGuard } from './play.guard';

@Component({ template: '' })
class Blank {}

describe('playGuard', () => {
  async function urlAfterOpening(url: string): Promise<string> {
    TestBed.configureTestingModule({
      providers: [
        { provide: GAME_REGISTRY, useValue: [createFakeGame().definition] },
        provideRouter([
          { path: '', component: Blank },
          { path: 'play/:gameId/:modeId/:difficulty', component: Blank, canActivate: [playGuard] },
        ]),
      ],
    });
    await RouterTestingHarness.create(url);
    return TestBed.inject(Router).url;
  }

  it.each(['easy', 'medium', 'hard'])('accepts a known game and mode in %s', async (difficulty) => {
    const url = `/play/fake/second/${difficulty}`;
    expect(await urlAfterOpening(url)).toBe(url);
  });

  it.each(['/play/unknown/first/easy', '/play/fake/unknown/easy', '/play/fake/first/unknown'])(
    'goes home from %s',
    async (url) => {
      expect(await urlAfterOpening(url)).toBe('/');
    },
  );
});
