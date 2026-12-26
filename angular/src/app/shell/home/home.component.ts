import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GAME_REGISTRY } from '../../core/game-registry';
import type { Difficulty, GameDefinition } from '../../core/game.model';
import { TEXTS } from '../../core/texts';
import { ArrowNavigation } from '../arrow-navigation.directive';
import { Icon } from '../icon/icon.component';

@Component({
  selector: 'app-home',
  imports: [ArrowNavigation, Icon, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class Home {
  protected readonly games = inject(GAME_REGISTRY);
  protected readonly texts = TEXTS;

  /** Until the mode and level screen exists, a tile starts the first mode in easy. */
  protected playLink(game: GameDefinition): string[] {
    const difficulty: Difficulty = 'easy';
    return ['/play', game.id, game.modes[0].id, difficulty];
  }
}
