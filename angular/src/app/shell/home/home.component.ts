import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GAME_REGISTRY } from '../../core/game-registry';
import { ProfileService } from '../../core/profile.service';
import { TEXTS } from '../../core/texts';
import { ArrowNavigation } from '../arrow-navigation.directive';
import { Avatar } from '../avatar/avatar.component';
import { ICONS, Icon } from '../icon/icon.component';

@Component({
  selector: 'app-home',
  imports: [ArrowNavigation, Avatar, Icon, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class Home {
  private readonly registry = inject(GAME_REGISTRY);
  private readonly profileService = inject(ProfileService);

  protected readonly player = this.profileService.active;
  protected readonly games = computed(() =>
    this.registry.map((game) => ({ ...game, stars: this.profileService.totalStars(game) })),
  );
  protected readonly texts = TEXTS;
  protected readonly icons = ICONS;
}
