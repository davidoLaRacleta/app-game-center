import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { pressKey } from '../testing';
import { ArrowNavigation } from './arrow-navigation.directive';

@Component({
  imports: [ArrowNavigation],
  template: '<div appArrowNavigation><button type="button">OK</button><input /></div>',
})
class Host {}

it('leaves the keys alone in a text field', () => {
  const fixture = TestBed.createComponent(Host);
  document.body.append(fixture.nativeElement);
  const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
  input.focus();
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter']) {
    expect(pressKey(key).defaultPrevented, key).toBe(false);
    expect(document.activeElement, key).toBe(input);
  }
});
