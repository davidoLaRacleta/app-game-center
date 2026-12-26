import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HoldButton } from './hold-button.component';

describe('HoldButton', () => {
  let fixture: ComponentFixture<HoldButton>;
  let button: HTMLButtonElement;
  const held = vi.fn();
  const send = (type: string) => button.dispatchEvent(new Event(type));
  const sendKey = (type: string, key: string, repeat = false) =>
    button.dispatchEvent(new KeyboardEvent(type, { key, repeat }));

  beforeEach(() => {
    vi.useFakeTimers();
    held.mockClear();
    fixture = TestBed.createComponent(HoldButton);
    fixture.componentRef.setInput('label', 'Réglages');
    fixture.componentRef.setInput('icon', 'M0 0');
    fixture.componentInstance.held.subscribe(held);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });
  afterEach(() => vi.useRealTimers());

  it('acts once, after three seconds, and shows the progress', () => {
    send('pointerdown');
    fixture.detectChanges();
    expect(button.classList).toContain('holding');
    vi.advanceTimersByTime(2999);
    expect(held).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(held).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(10_000);
    expect(held).toHaveBeenCalledTimes(1);
  });

  it.each(['pointerup', 'pointerleave', 'pointercancel', 'blur'])('gives up on %s', (type) => {
    send('pointerdown');
    vi.advanceTimersByTime(2900);
    send(type);
    fixture.detectChanges();
    expect(button.classList).not.toContain('holding');
    vi.advanceTimersByTime(5000);
    expect(held).not.toHaveBeenCalled();
  });

  it('starts from zero at each press', () => {
    send('pointerdown');
    vi.advanceTimersByTime(2000);
    send('pointerup');
    send('pointerdown');
    vi.advanceTimersByTime(2000);
    expect(held).not.toHaveBeenCalled();
  });

  it('gives up when the page is hidden or the button removed', () => {
    send('pointerdown');
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(5000);
    send('pointerdown');
    fixture.destroy();
    vi.advanceTimersByTime(5000);
    expect(held).not.toHaveBeenCalled();
  });

  it.each(['Enter', ' '])('can be held with the key %j', (key) => {
    sendKey('keydown', key);
    vi.advanceTimersByTime(1500);
    // The keyboard repeats a held key: the count must not start again.
    sendKey('keydown', key, true);
    vi.advanceTimersByTime(1500);
    expect(held).toHaveBeenCalledTimes(1);

    sendKey('keydown', key);
    vi.advanceTimersByTime(1000);
    sendKey('keyup', key);
    vi.advanceTimersByTime(5000);
    expect(held).toHaveBeenCalledTimes(1);
  });

  it('ignores clicks, other keys and other mouse buttons', () => {
    button.click();
    sendKey('keydown', 'a');
    button.dispatchEvent(new MouseEvent('pointerdown', { button: 2 }));
    vi.advanceTimersByTime(5000);
    expect(held).not.toHaveBeenCalled();
  });
});
