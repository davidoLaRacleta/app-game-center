import {
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AudioService } from '../../core/audio.service';
import { ProfileService } from '../../core/profile.service';
import { MIN_VOLUME, Profile } from '../../core/save-data';
import { TEXTS } from '../../core/texts';
import { ArrowNavigation } from '../arrow-navigation.directive';
import { Avatar } from '../avatar/avatar.component';
import { ICONS, Icon } from '../icon/icon.component';

/** What the parent is asked to confirm. */
interface Confirmation {
  readonly action: 'delete' | 'reset';
  readonly profile: Profile;
}

const SAMPLE_FREQUENCY = 523.25;

/** Settings for the parents, who can read: unlike the other screens, it relies on text. */
@Component({
  selector: 'app-settings',
  imports: [ArrowNavigation, Avatar, Icon, RouterLink],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.css',
  host: { '(document:keydown.escape)': 'onEscape($event)' },
})
export class Settings implements OnDestroy {
  private readonly router = inject(Router);
  private readonly audio = inject(AudioService);
  private readonly profileService = inject(ProfileService);
  private readonly session = this.audio.openSession();
  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  protected readonly muted = this.audio.muted;
  protected readonly volume = computed(() => Math.round(this.audio.volume() * 100));
  protected readonly players = computed(() =>
    this.profileService.profiles().map((profile) => ({
      profile,
      stars: Object.values(profile.stars).reduce<number>((total, stars) => total + stars, 0),
    })),
  );
  protected readonly confirmation = signal<Confirmation | undefined>(undefined);
  protected readonly minVolume = MIN_VOLUME * 100;
  protected readonly texts = TEXTS;
  protected readonly icons = ICONS;

  constructor() {
    effect(() => {
      const dialog = this.dialog()?.nativeElement;
      // Reads the confirmation too: asked again very fast, it finds the same element, closed.
      if (this.confirmation() && dialog && !dialog.open) {
        // As a modal, the dialog keeps the focus and blocks the rest of the screen.
        dialog.showModal();
      }
    });
  }

  ngOnDestroy(): void {
    this.session.release();
  }

  protected setVolume(percent: number): void {
    this.audio.setVolume(percent / 100);
  }

  protected playSample(): void {
    this.session.audio.playNote(SAMPLE_FREQUENCY, 700);
  }

  protected toggleSound(): void {
    this.audio.toggleMuted();
  }

  protected confirm({ action, profile }: Confirmation): void {
    this.closeDialog();
    if (action === 'delete') {
      this.profileService.remove(profile.id);
    } else {
      this.profileService.resetStars(profile.id);
    }
  }

  protected closeDialog(): void {
    // Closed before it is removed, so that the focus returns to the button that opened it.
    this.dialog()?.nativeElement.close();
    this.confirmation.set(undefined);
  }

  protected onEscape(event: Event): void {
    if (this.confirmation()) {
      event.preventDefault();
      this.closeDialog();
    } else {
      void this.router.navigate(['/profiles']);
    }
  }
}
