import { Component, computed, input } from '@angular/core';
import type { AvatarId } from '../../core/avatars';
import { AVATAR_DRAWINGS } from './avatar-drawings';

/** Animal of a player. It fills the width of its container. */
@Component({
  selector: 'app-avatar',
  template: `
    <svg viewBox="0 0 100 100" aria-hidden="true">
      @for (shape of drawing(); track $index) {
        <path [attr.fill]="shape[0]" [attr.d]="shape[1]" />
      }
    </svg>
  `,
  styles: `
    :host,
    svg {
      display: block;
      width: 100%;
    }
  `,
})
export class Avatar {
  readonly avatarId = input.required<AvatarId>();
  protected readonly drawing = computed(() => AVATAR_DRAWINGS[this.avatarId()]);
}
