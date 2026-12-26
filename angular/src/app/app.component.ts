import { Component, DOCUMENT, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AudioService } from './core/audio.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: '<router-outlet />',
})
export class App {
  constructor() {
    // Created at startup so that the very first gesture, on the home screen, unlocks the sound.
    inject(AudioService);
    // Safari on iPad only shows the pressed look (:active) of a page that listens to touches.
    inject(DOCUMENT).addEventListener('touchstart', () => undefined, { passive: true });
  }
}
