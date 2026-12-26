import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AudioService } from '../../core/audio.service';
import { GAME_REGISTRY } from '../../core/game-registry';
import type { GameDefinition, GameResult } from '../../core/game.model';
import { ProfileService } from '../../core/profile.service';
import { createFakeGame } from '../../testing';
import { GameHost } from './game-host.component';

describe('GameHost', () => {
  let fake: ReturnType<typeof createFakeGame>;
  let fixture: ComponentFixture<GameHost>;
  let element: HTMLElement;
  const navigate = vi.fn(async () => true);
  const release = vi.fn();
  const toggleMuted = vi.fn();
  const recordStars = vi.fn();
  const muted = signal(false);
  const result = (stars: 1 | 2 | 3): GameResult => ({
    gameId: 'fake',
    modeId: 'second',
    difficulty: 'hard',
    stars,
    durationMs: 1000,
  });

  beforeEach(() => {
    vi.clearAllMocks();
    muted.set(false);
    fake = createFakeGame();
    TestBed.configureTestingModule({
      providers: [
        { provide: GAME_REGISTRY, useValue: [fake.definition] },
        { provide: ProfileService, useValue: { recordStars } },
        { provide: Router, useValue: { navigate } },
        {
          provide: AudioService,
          useValue: {
            muted,
            toggleMuted,
            openSession: () => ({ audio: { playNote: vi.fn() }, release }),
          },
        },
      ],
    });
  });

  afterEach(() => vi.restoreAllMocks());

  async function open(): Promise<void> {
    fixture = TestBed.createComponent(GameHost);
    fixture.componentRef.setInput('gameId', 'fake');
    fixture.componentRef.setInput('modeId', 'second');
    fixture.componentRef.setInput('difficulty', 'hard');
    element = fixture.nativeElement;
    await fixture.whenStable();
    await settle();
  }

  /** Lets load() finish, then the view refresh. */
  async function settle(): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  const click = (selector: string) => element.querySelector<HTMLElement>(selector)!.click();
  const containers = () => element.querySelectorAll('.game-container');

  describe('life cycle', () => {
    it('starts the game with the mode and level of the address', async () => {
      await open();
      expect(fake.plays).toHaveLength(1);
      expect(fake.plays[0].context).toMatchObject({ modeId: 'second', difficulty: 'hard' });
      expect(fake.plays[0].context.parent).toBe(containers()[0]);
    });

    it('does not start a game that finishes loading after leaving', async () => {
      let finishLoading!: () => void;
      fake.load.mockImplementation(
        () => new Promise((resolve) => (finishLoading = () => resolve(fake.createGame))),
      );
      await open();
      expect(element.querySelector('[role=status]')).not.toBeNull();
      fixture.destroy();
      finishLoading();
      await Promise.resolve();
      expect(fake.plays).toHaveLength(0);
    });

    it('releases everything when leaving', async () => {
      await open();
      const container = containers()[0];
      fixture.destroy();
      expect(fake.plays[0].instance.destroy).toHaveBeenCalledTimes(1);
      expect(container.parentNode).toBeNull();
      expect(release).toHaveBeenCalledTimes(1);
    });

    it('keeps the first result when the game finishes twice', async () => {
      await open();
      const { context } = fake.plays[0];
      context.onFinish(result(2));
      context.onFinish(result(3));
      await settle();
      expect(element.querySelectorAll('.end')).toHaveLength(1);
      expect(element.querySelectorAll('.earned')).toHaveLength(2);
    });

    it('records the stars once, for the mode and level of the address', async () => {
      await open();
      const { context } = fake.plays[0];
      context.onFinish({ ...result(2), gameId: 'other', modeId: 'first', difficulty: 'easy' });
      context.onFinish(result(3));
      expect(recordStars.mock.calls).toEqual([['fake', 'second', 'hard', 2]]);
    });

    it('records nothing when leaving before the end', async () => {
      await open();
      fixture.destroy();
      fake.plays[0].context.onFinish(result(3));
      expect(recordStars).not.toHaveBeenCalled();
    });

    it('replays with a new game and ignores the old one', async () => {
      await open();
      fake.plays[0].context.onFinish(result(1));
      await settle();
      click('.replay');
      await settle();

      expect(fake.plays).toHaveLength(2);
      expect(fake.plays[0].instance.destroy).toHaveBeenCalledTimes(1);
      expect(release).toHaveBeenCalledTimes(1);
      expect(containers()).toHaveLength(1);
      expect(fake.plays[1].context).toMatchObject({ modeId: 'second', difficulty: 'hard' });

      fake.plays[0].context.onFinish(result(1));
      await settle();
      expect(element.querySelector('.end')).toBeNull();
    });

    it.each<[string, (load: typeof fake.load) => void]>([
      ['cannot be loaded', (load) => load.mockRejectedValueOnce(new Error('offline'))],
      [
        'fails to start',
        (load) =>
          load.mockResolvedValueOnce((() => {
            throw new Error('broken');
          }) as Awaited<ReturnType<GameDefinition['load']>>),
      ],
    ])('offers to retry when the game %s', async (_, fail) => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      fail(fake.load);
      await open();
      expect(containers()).toHaveLength(0);
      expect(element.querySelector('.home')).not.toBeNull();
      click('.retry');
      await settle();
      expect(fake.plays).toHaveLength(1);
      expect(element.querySelector('.retry')).toBeNull();
    });
  });

  describe('commands', () => {
    beforeEach(open);

    it('goes home with the home button, Escape or the game itself', () => {
      click('.home');
      expect(navigate).toHaveBeenCalledTimes(1);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(navigate).toHaveBeenCalledTimes(2);
      fake.plays[0].context.onExit();
      expect(navigate).toHaveBeenCalledTimes(3);
      expect(navigate).toHaveBeenLastCalledWith(['/']);
    });

    it('goes home from the end screen', async () => {
      fake.plays[0].context.onFinish(result(3));
      await settle();
      click('.end-home');
      expect(navigate).toHaveBeenCalledWith(['/']);
    });

    it('toggles the sound and shows its state', async () => {
      const icon = () => element.querySelector('.sound path')!.getAttribute('d');
      const iconWithSound = icon();
      click('.sound');
      expect(toggleMuted).toHaveBeenCalledTimes(1);
      muted.set(true);
      await fixture.whenStable();
      expect(icon()).not.toBe(iconWithSound);
      expect(element.querySelector('.sound')!.getAttribute('aria-label')).toBe('Remettre le son');
    });
  });

  describe('page', () => {
    const setHidden = (hidden: boolean) => {
      vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden);
      document.dispatchEvent(new Event('visibilitychange'));
    };
    const isBlocked = (type: string, target: EventTarget) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      target.dispatchEvent(event);
      return event.defaultPrevented;
    };

    it('pauses while hidden and resumes when visible', async () => {
      await open();
      const { instance } = fake.plays[0];
      setHidden(true);
      expect(instance.pause).toHaveBeenCalledTimes(1);
      expect(instance.resume).not.toHaveBeenCalled();
      setHidden(false);
      expect(instance.resume).toHaveBeenCalledTimes(1);
    });

    it('starts paused when the page was hidden during loading', async () => {
      setHidden(true);
      await open();
      expect(fake.plays[0].instance.pause).toHaveBeenCalledTimes(1);
    });

    it('blocks accidental gestures, except the click of a button', async () => {
      await open();
      const container = containers()[0];
      for (const type of ['gesturestart', 'touchmove', 'dblclick', 'contextmenu', 'touchend']) {
        expect(isBlocked(type, container), type).toBe(true);
      }
      expect(isBlocked('touchend', element.querySelector('.home path')!)).toBe(false);
    });

    it('removes its listeners when leaving', async () => {
      await open();
      const { instance } = fake.plays[0];
      fixture.destroy();
      for (const type of ['gesturestart', 'touchmove', 'dblclick', 'contextmenu', 'touchend']) {
        expect(isBlocked(type, document.body), type).toBe(false);
      }
      setHidden(true);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      expect(instance.pause).not.toHaveBeenCalled();
      expect(navigate).not.toHaveBeenCalled();
    });
  });
});
