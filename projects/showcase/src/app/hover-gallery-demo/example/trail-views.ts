import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyHoverGallery } from '@ngx-daisy/cdk/hover-gallery';

@Component({
  selector: 'demo-trail-views',
  imports: [DsyHoverGallery],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `<dsy-hover-gallery label="Trail guide views" [images]="views" controls />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TrailViews {
  protected readonly views = [
    { src: '/display/mountain.svg', alt: 'Sunrise over the alpine ridge' },
    { src: '/display/coast.svg', alt: 'Cliffs rising above the coastal trail' },
    { src: '/display/desert.svg', alt: 'Evening light over the desert dunes' },
  ];
}
