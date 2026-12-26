import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AVATAR_IDS, AvatarId } from '../../core/avatars';
import { ProfileService } from '../../core/profile.service';
import { MAX_NAME_LENGTH, cleanName } from '../../core/save-data';
import { TEXTS } from '../../core/texts';
import { Avatar } from '../avatar/avatar.component';
import { ICONS, Icon } from '../icon/icon.component';

@Component({
  selector: 'app-new-profile',
  imports: [Avatar, Icon, RouterLink],
  templateUrl: './new-profile.component.html',
  styleUrl: './new-profile.component.css',
  host: { '(document:keydown.escape)': 'cancel()' },
})
export class NewProfile {
  private readonly router = inject(Router);
  private readonly profileService = inject(ProfileService);
  private created = false;

  protected readonly name = signal('');
  protected readonly avatarId = signal(this.firstFreeAvatar());
  protected readonly canCreate = computed(() => cleanName(this.name()) !== '');
  protected readonly avatarIds = AVATAR_IDS;
  protected readonly maxNameLength = MAX_NAME_LENGTH;
  protected readonly texts = TEXTS;
  protected readonly icons = ICONS;

  protected create(event: Event): void {
    event.preventDefault();
    // Enter held down submits several times before the home screen appears.
    if (!this.canCreate() || this.created) {
      return;
    }
    this.created = true;
    this.profileService.create(this.name(), this.avatarId());
    void this.router.navigate(['/']);
  }

  protected cancel(): void {
    void this.router.navigate(['/profiles']);
  }

  private firstFreeAvatar(): AvatarId {
    const used = this.profileService.profiles().map(({ avatarId }) => avatarId);
    return AVATAR_IDS.find((id) => !used.includes(id)) ?? AVATAR_IDS[0];
  }
}
