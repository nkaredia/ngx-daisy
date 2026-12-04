import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyHover3d } from '@ngx-daisy/cdk/hover-3d';

@Component({
  selector: 'demo-coastal-trail-guide',
  imports: [DsyHover3d],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <dsy-hover-3d>
      <figure class="overflow-hidden rounded-box border border-base-300 bg-base-100">
        <img src="/display/coast.svg" width="960" height="540" alt="" class="block w-full" />
        <figcaption class="p-4">
          <strong>Coastal trail guide</strong>
          <p class="text-sm">Three walks from the harbor to the headland.</p>
        </figcaption>
      </figure>
    </dsy-hover-3d>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class CoastalTrailGuide {}
