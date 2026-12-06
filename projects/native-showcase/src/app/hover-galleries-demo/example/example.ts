import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  input,
  linkedSignal,
} from '@angular/core';
import { DsyHoverGallery, type DsyGalleryImage } from '@ngx-daisy/native/hover-gallery';
import type { PlaygroundValue, PlaygroundValues } from '../../playground/types';

@Component({
  selector: 'app-hover-galleries-preview',
  standalone: true,
  imports: [DsyHoverGallery],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './example.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeHoverGalleriesPreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly images: readonly DsyGalleryImage[] = [
    { src: '~/assets/display/gallery-mountain.png', alt: 'Alpine landscape' },
    { src: '~/assets/display/gallery-coast.png', alt: 'Coastal landscape' },
    { src: '~/assets/display/gallery-desert.png', alt: 'Desert landscape' },
  ];
  protected readonly current = linkedSignal(computed(() => this.setting<number>('activeIndex', 0)));

  protected setting<T extends PlaygroundValue>(name: string, fallback: T): T {
    const group = this.values()[0];
    return group && Object.hasOwn(group, name) ? (group[name] as T) : fallback;
  }
}
