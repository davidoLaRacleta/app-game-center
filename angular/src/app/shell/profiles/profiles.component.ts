import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { HELD_BY_PARENT } from '../../core/guards';
import { ProfileService } from '../../core/profile.service';
import { TEXTS } from '../../core/texts';
import { ArrowNavigation } from '../arrow-navigation.directive';
import { Avatar } from '../avatar/avatar.component';
import { HoldButton } from '../settings/hold-button.component';
import { ICONS, Icon } from '../icon/icon.component';

/** First screen of the app: who is playing? */
@Component({
  selector: 'app-profiles',
  imports: [ArrowNavigation, Avatar, HoldButton, Icon, RouterLink],
  templateUrl: './profiles.component.html',
  styleUrl: './profiles.component.css',
})
export class Profiles {
  private readonly router = inject(Router);
  private readonly profileService = inject(ProfileService);

  protected readonly profiles = this.profileService.profiles;
  protected readonly texts = TEXTS;
  protected readonly icons = ICONS;

  protected choose(id: string): void {
    this.profileService.select(id);
    void this.router.navigate(['/']);
  }

  protected openSettings(): void {
    void this.router.navigate(['/settings'], { info: HELD_BY_PARENT });
  }
}
