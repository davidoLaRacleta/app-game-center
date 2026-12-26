import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GAME_REGISTRY } from '../../core/game-registry';
import { DIFFICULTIES } from '../../core/game.model';
import { ProfileService } from '../../core/profile.service';
import { TEXTS } from '../../core/texts';
import { ArrowNavigation } from '../arrow-navigation.directive';
import { ICONS, Icon } from '../icon/icon.component';
import { StarsRow } from '../stars/stars.component';

/** One, two or three rising bars: the number says the same thing as the color. */
const LEVEL_LOOKS = {
  easy: { icon: 'M9.5 14h5v7h-5z', color: '#15803d' },
  medium: { icon: 'M6 14h5v7H6zM13 8.5h5V21h-5z', color: '#b45309' },
  hard: { icon: 'M2.5 14h5v7h-5zM9.5 8.5h5V21h-5zM16.5 3h5v18h-5z', color: '#b91c1c' },
} as const;

/** Choice of the level, with the stars already earned. */
@Component({
  selector: 'app-level-menu',
  imports: [ArrowNavigation, Icon, RouterLink, StarsRow],
  templateUrl: './level-menu.component.html',
  styleUrl: './level-menu.component.css',
  host: { '(document:keydown.escape)': 'goHome()' },
})
export class LevelMenu {
  /** Route parameters, already checked by the guard. */
  readonly gameId = input.required<string>();
  readonly modeId = input.required<string>();

  private readonly router = inject(Router);
  private readonly registry = inject(GAME_REGISTRY);
  private readonly profileService = inject(ProfileService);

  protected readonly game = computed(() => this.registry.find(({ id }) => id === this.gameId())!);
  protected readonly levels = computed(() =>
    DIFFICULTIES.map((difficulty) => ({
      ...LEVEL_LOOKS[difficulty],
      difficulty,
      title: TEXTS.levels[difficulty],
      stars: this.profileService.stars(this.gameId(), this.modeId(), difficulty),
    })),
  );
  protected readonly texts = TEXTS;
  protected readonly icons = ICONS;

  protected goHome(): void {
    void this.router.navigate(['/']);
  }
}
