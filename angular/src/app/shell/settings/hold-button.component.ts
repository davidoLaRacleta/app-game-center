import { Component, OnDestroy, input, output, signal } from '@angular/core';
import { Icon } from '../icon/icon.component';

export const HOLD_MS = 3000;

/** Button that only acts when it is held down, so that a child does not use it by accident. */
@Component({
  selector: 'app-hold-button',
  imports: [Icon],
  template: `
    <button
      type="button"
      class="icon-button"
      [class.holding]="isHolding()"
      [attr.aria-label]="label()"
      (pointerdown)="onPointerdown($event)"
      (pointerup)="cancel()"
      (pointerleave)="cancel()"
      (pointercancel)="cancel()"
      (keydown)="onKeydown($event)"
      (keyup)="cancel()"
      (blur)="cancel()"
      (contextmenu)="$event.preventDefault()"
    >
      <app-icon [path]="icon()" />
      <svg class="ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" pathLength="1" [style.animation-duration.ms]="holdMs" />
      </svg>
    </button>
  `,
  styleUrl: './hold-button.component.css',
  host: { '(document:visibilitychange)': 'cancel()' },
})
export class HoldButton implements OnDestroy {
  readonly label = input.required<string>();
  readonly icon = input.required<string>();
  readonly held = output<void>();

  protected readonly isHolding = signal(false);
  protected readonly holdMs = HOLD_MS;
  private timer?: ReturnType<typeof setTimeout>;

  ngOnDestroy(): void {
    this.cancel();
  }

  protected onPointerdown(event: PointerEvent): void {
    if (event.button > 0) {
      return;
    }
    // A finger stays attached to its first element: without this, leaving it goes unnoticed.
    const button = event.currentTarget as HTMLElement;
    if (button.hasPointerCapture?.(event.pointerId)) {
      button.releasePointerCapture(event.pointerId);
    }
    this.start();
  }

  protected onKeydown({ key, repeat }: KeyboardEvent): void {
    if ((key === 'Enter' || key === ' ') && !repeat) {
      this.start();
    }
  }

  protected cancel(): void {
    clearTimeout(this.timer);
    this.isHolding.set(false);
  }

  private start(): void {
    this.cancel();
    this.isHolding.set(true);
    this.timer = setTimeout(() => {
      this.isHolding.set(false);
      this.held.emit();
    }, HOLD_MS);
  }
}
