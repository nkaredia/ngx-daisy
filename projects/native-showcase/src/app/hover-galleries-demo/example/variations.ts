import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyHoverGallery, type DsyGalleryImage } from '@ngx-daisy/native/hover-gallery';

@Component({
  selector: 'app-hover-galleries-variations',
  standalone: true,
  imports: [DsyHoverGallery],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyHoverGallery
      label="Weekend trails"
      [images]="weekend"
      [controls]="false"
      [height]="120"
      previousLabel="Previous trail"
      nextLabel="Next trail"
    ></StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeHoverGalleriesVariations {
  protected readonly weekend: readonly DsyGalleryImage[] = [
    { src: '~/assets/display/gallery-mountain.png', alt: 'Mountain trail' },
    { src: '~/assets/display/gallery-coast.png', alt: 'Coastal trail' },
  ];
}
