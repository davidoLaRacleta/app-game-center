import { Component, input } from '@angular/core';

/** Icons of the shell, as SVG path data drawn in a 24 x 24 box. */
export const ICONS = {
  back: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z',
  check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z',
  plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6z',
  home: 'M12 3 2 12h3v8h5v-6h4v6h5v-8h3z',
  replay: 'M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z',
  soundOn:
    'M3 9v6h4l5 5V4L7 9zM14 8v8a4.5 4.5 0 0 0 0-8zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z',
  soundOff:
    'M3 9v6h4l5 5V4L7 9zM22 9.4 20.6 8 18 10.6 15.4 8 14 9.4l2.6 2.6L14 14.6l1.4 1.4 2.6-2.6 2.6 2.6 1.4-1.4-2.6-2.6z',
  settings:
    'M10.3 4.6L10.4 1.5L13.6 1.5L13.7 4.6L16.0 5.6L18.3 3.5L20.5 5.7L18.4 8.0L19.4 10.3L22.5 10.4L22.5 13.6L19.4 13.7L18.4 16.0L20.5 18.3L18.3 20.5L16.0 18.4L13.7 19.4L13.6 22.5L10.4 22.5L10.3 19.4L8.0 18.4L5.7 20.5L3.5 18.3L5.6 16.0L4.6 13.7L1.5 13.6L1.5 10.4L4.6 10.3L5.6 8.0L3.5 5.7L5.7 3.5L8.0 5.6zM12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2z',
  star: 'M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.7l-6.2 3.5 1.4-7L2 9.4l7-.8z',
} as const;

@Component({
  selector: 'app-icon',
  template: `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="currentColor" [attr.d]="path()" />
    </svg>
  `,
  styles: `
    :host,
    svg {
      display: block;
      width: 100%;
      height: 100%;
    }
  `,
})
export class Icon {
  readonly path = input.required<string>();
}
