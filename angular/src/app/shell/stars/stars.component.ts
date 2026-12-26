import { Component, computed, input } from '@angular/core';
import { TEXTS } from '../../core/texts';
import { ICONS, Icon } from '../icon/icon.component';

/** Row of three stars. Its size follows the font size. */
@Component({
  selector: 'app-stars',
  imports: [Icon],
  template: `
    @for (earned of stars(); track $index) {
      <app-icon class="star" [class.earned]="earned" [path]="icon" />
    }
  `,
  styleUrl: './stars.component.css',
  host: { role: 'img', '[attr.aria-label]': 'label()' },
})
export class StarsRow {
  readonly count = input.required<number>();
  protected readonly stars = computed(() => [1, 2, 3].map((rank) => rank <= this.count()));
  protected readonly label = computed(() => TEXTS.stars(this.count()));
  protected readonly icon = ICONS.star;
}
