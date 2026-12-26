import { Directive, ElementRef, inject } from '@angular/core';

/**
 * Keyboard navigation between the links and buttons of a screen: the arrows move,
 * Enter and Space activate. Use it on one visible element at a time.
 */
@Directive({
  selector: '[appArrowNavigation]',
  host: { '(document:keydown)': 'onKeydown($event)' },
})
export class ArrowNavigation {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected onKeydown(event: KeyboardEvent): void {
    // The arrows, Space and Enter keep their usual effect while typing.
    if (event.target instanceof HTMLInputElement) {
      return;
    }
    // An open dialog hides the rest of the screen.
    const scope = this.element.querySelector('dialog[open]') ?? this.element;
    const items = Array.from(scope.querySelectorAll<HTMLElement>('a[href], button'));
    const index = items.findIndex((item) => item === event.target);

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        items[(index + 1) % items.length]?.focus();
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        items[index <= 0 ? items.length - 1 : index - 1]?.focus();
        break;
      case 'Enter':
      case ' ':
        if (index < 0) {
          return;
        }
        // The browser ignores Space on links. A key held down must not activate anything.
        if (!event.repeat) {
          items[index].click();
        }
        break;
      default:
        return;
    }
    event.preventDefault();
  }
}
