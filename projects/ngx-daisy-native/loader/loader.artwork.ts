import {
  DestroyRef,
  Directive,
  ElementRef,
  ErrorHandler,
  effect,
  inject,
  input,
} from '@angular/core';
import { Color, type ContentView } from '@nativescript/core';
import type { SVGView } from '@nativescript-community/ui-svg';

type LoaderShape = 'spinner' | 'ring' | 'infinity';
let svgModule: Promise<typeof import('@nativescript-community/ui-svg')> | undefined;

function drawArtwork(shape: LoaderShape, value: number | null, color: Color): string {
  const stroke = `rgb(${color.r},${color.g},${color.b})`;
  const circle = '<circle cx="20" cy="20" r="16"/>';
  const infinity =
    '<path d="M12 13c-10 0-10 14 0 14 7 0 9-14 16-14 10 0 10 14 0 14-7 0-9-14-16-14z"/>';
  let artwork: string;
  if (shape === 'infinity') {
    artwork = infinity;
  } else {
    const percent = value ?? 68;
    const angle = (percent / 100) * 2 * Math.PI;
    const x = 20 + 16 * Math.sin(angle);
    const y = 20 - 16 * Math.cos(angle);
    const segment =
      percent === 100
        ? circle
        : percent === 0
          ? ''
          : `<path d="M20 4 A16 16 0 ${percent > 50 ? 1 : 0} 1 ${x} ${y}"/>`;
    artwork = `<g opacity="0.24">${circle}</g>${segment}`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="${stroke}" stroke-opacity="${color.a / 255}" stroke-width="3.5" stroke-linecap="round">${artwork}</svg>`;
}

/** Render progress geometry in the platform's SVG view, using the slot's resolved text color. */
@Directive({ selector: 'ContentView[dsyLoaderArtwork]', standalone: true })
export class DsyLoaderArtwork {
  readonly shape = input.required<LoaderShape>({ alias: 'dsyLoaderArtwork' });
  readonly progress = input<number | null>(null);

  constructor() {
    const host = inject<ElementRef<ContentView>>(ElementRef).nativeElement;
    const destroy = inject(DestroyRef);
    const errors = inject(ErrorHandler);
    if (typeof host.on !== 'function') return;

    let artwork: SVGView | undefined;
    let installing = false;
    let disposed = false;
    const draw = () => {
      const shape = this.shape();
      const progress = this.progress();
      if (disposed || !host.isLoaded) return;
      if (artwork) {
        artwork.src = drawArtwork(shape, progress, host.style.color ?? new Color('black'));
      } else if (!installing) {
        installing = true;
        svgModule ??= import('@nativescript-community/ui-svg');
        void svgModule
          .then(({ SVGView }) => {
            if (disposed) return;
            artwork = new SVGView();
            artwork.isUserInteractionEnabled = false;
            host.content = artwork;
            draw();
          })
          .catch((error) => {
            if (!disposed) errors.handleError(error);
          })
          .finally(() => (installing = false));
      }
    };
    host.on('loaded', draw);
    host.style.on('colorChange', draw);
    effect(draw);
    destroy.onDestroy(() => {
      disposed = true;
      host.off('loaded', draw);
      host.style.off('colorChange', draw);
      if (artwork) host.content = null!;
    });
  }
}
