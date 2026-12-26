import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { GAME_REGISTRY } from '../../core/game-registry';
import { TEXTS } from '../../core/texts';
import { ArrowNavigation } from '../arrow-navigation.directive';
import { ICONS, Icon } from '../icon/icon.component';

/** Choice of the mode, for games that have several. */
@Component({
  selector: 'app-mode-menu',
  imports: [ArrowNavigation, Icon, RouterLink],
  templateUrl: './mode-menu.component.html',
  host: { '(document:keydown.escape)': 'goHome()' },
})
export class ModeMenu {
  /** Route parameter, already checked by the guard. */
  readonly gameId = input.required<string>();

  private readonly router = inject(Router);
  private readonly registry = inject(GAME_REGISTRY);

  protected readonly game = computed(() => this.registry.find(({ id }) => id === this.gameId())!);
  protected readonly texts = TEXTS;
  protected readonly icons = ICONS;

  protected goHome(): void {
    void this.router.navigate(['/']);
  }
}
