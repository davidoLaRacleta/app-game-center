import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ProfileService } from '../../core/profile.service';
import { TEXTS } from '../../core/texts';
import { ArrowNavigation } from '../arrow-navigation.directive';
import { Avatar } from '../avatar/avatar.component';
import { ICONS, Icon } from '../icon/icon.component';

/** First screen of the app: who is playing? */
@Component({
  selector: 'app-profiles',
  imports: [ArrowNavigation, Avatar, Icon, RouterLink],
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
}
