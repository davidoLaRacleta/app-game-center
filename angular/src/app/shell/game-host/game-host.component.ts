import {
  AfterViewInit,
  Component,
  DOCUMENT,
  ElementRef,
  OnDestroy,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { AudioService, AudioSession } from '../../core/audio.service';
import { GAME_REGISTRY } from '../../core/game-registry';
import type { Difficulty, GameInstance, GameResult } from '../../core/game.model';
import { ProfileService } from '../../core/profile.service';
import { TEXTS } from '../../core/texts';
import { ArrowNavigation } from '../arrow-navigation.directive';
import { Confetti } from '../confetti/confetti.component';
import { ICONS, Icon } from '../icon/icon.component';
import { StarsRow } from '../stars/stars.component';

/** Everything that one play leaves behind and that must be released. */
interface Play {
  readonly container: HTMLElement;
  readonly session: AudioSession;
  instance?: GameInstance;
}

/** Runs one game: loading, pause, end screen and complete cleanup. */
@Component({
  selector: 'app-game-host',
  imports: [ArrowNavigation, Confetti, Icon, StarsRow],
  templateUrl: './game-host.component.html',
  styleUrl: './game-host.component.css',
  host: {
    '(document:keydown.escape)': 'goHome()',
    '(document:visibilitychange)': 'onVisibilityChange()',
  },
})
export class GameHost implements AfterViewInit, OnDestroy {
  /** Route parameters, already checked by the guard. */
  readonly gameId = input.required<string>();
  readonly modeId = input.required<string>();
  readonly difficulty = input.required<Difficulty>();

  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);
  private readonly registry = inject(GAME_REGISTRY);
  private readonly audio = inject(AudioService);
  private readonly profileService = inject(ProfileService);
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');

  private readonly gestureListeners = new AbortController();
  private play?: Play;
  /** Identifies the latest launch, so that anything coming from an older one is ignored. */
  private launchId = 0;

  protected readonly state = signal<'loading' | 'playing' | 'finished' | 'error'>('loading');
  protected readonly result = signal<GameResult | undefined>(undefined);
  protected readonly muted = this.audio.muted;
  protected readonly texts = TEXTS;
  protected readonly icons = ICONS;

  ngAfterViewInit(): void {
    this.blockAccidentalGestures();
    void this.launch();
  }

  ngOnDestroy(): void {
    this.gestureListeners.abort();
    this.stop();
  }

  /** Starts a new play. Also used to replay and to retry after an error. */
  protected async launch(): Promise<void> {
    this.stop();
    const launchId = this.launchId;
    const isCurrent = () => launchId === this.launchId;
    this.result.set(undefined);
    this.state.set('loading');

    try {
      const game = this.registry.find(({ id }) => id === this.gameId())!;
      const createGame = await game.load();
      if (!isCurrent()) {
        return;
      }

      const play: Play = { container: this.createContainer(), session: this.audio.openSession() };
      this.play = play;
      this.state.set('playing');
      play.instance = createGame({
        parent: play.container,
        modeId: this.modeId(),
        difficulty: this.difficulty(),
        audio: play.session.audio,
        onFinish: (result) => {
          if (isCurrent() && this.state() === 'playing') {
            this.profileService.recordStars(
              // From the address: a game cannot change the score of another one.
              this.gameId(),
              this.modeId(),
              this.difficulty(),
              result.stars,
            );
            this.result.set(result);
            this.state.set('finished');
          }
        },
        onExit: () => {
          if (isCurrent()) {
            this.goHome();
          }
        },
      });
      if (this.document.hidden) {
        play.instance.pause();
      }
    } catch (error) {
      if (isCurrent()) {
        console.error(error);
        this.stop();
        this.state.set('error');
      }
    }
  }

  protected goHome(): void {
    void this.router.navigate(['/']);
  }

  protected toggleSound(event: MouseEvent): void {
    this.audio.toggleMuted();
    // After a click or a tap (detail > 0), the keyboard goes back to the game.
    if (event.detail > 0 && this.state() === 'playing') {
      this.play?.container.focus();
    }
  }

  protected onVisibilityChange(): void {
    if (this.document.hidden) {
      this.play?.instance?.pause();
    } else {
      this.play?.instance?.resume();
    }
  }

  private stop(): void {
    this.launchId++;
    const play = this.play;
    this.play = undefined;
    try {
      play?.instance?.destroy();
    } finally {
      // Done even if the game fails to clean up after itself.
      play?.container.remove();
      play?.session.release();
    }
  }

  /** Each play has its own element: Phaser removes its canvas one frame after destroy(). */
  private createContainer(): HTMLElement {
    const container = this.document.createElement('div');
    container.className = 'game-container';
    container.style.cssText = 'position: absolute; inset: 0; outline: none';
    // Focusable, so that the game only hears the keyboard while no button has the focus.
    container.tabIndex = -1;
    this.stage().nativeElement.append(container);
    container.focus();
    return container;
  }

  /** Safari may ignore the viewport and touch-action rules, so zoom is also blocked here. */
  private blockAccidentalGestures(): void {
    const options = { passive: false, signal: this.gestureListeners.signal };
    const block = (event: Event) => event.preventDefault();
    for (const type of ['gesturestart', 'touchmove', 'dblclick', 'contextmenu']) {
      this.document.addEventListener(type, block, options);
    }
    // Stops the double-tap zoom. Buttons still need the click that follows the touch.
    this.document.addEventListener(
      'touchend',
      (event) => {
        if (!(event.target instanceof Element && event.target.closest('button'))) {
          block(event);
        }
      },
      options,
    );
  }
}
