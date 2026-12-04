import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyMask } from '@ngx-daisy/cdk/mask';

@Component({
  selector: 'demo-destination-mask-example',
  imports: [DsyMask],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <figure class="flex max-w-xs flex-wrap items-center gap-4">
      <img
        dsyMask
        shape="squircle"
        src="/display/coast.svg"
        alt="Illustration of a layered coastline at sunset"
        width="96"
        height="96"
        class="size-24 shrink-0 object-cover"
      />
      <figcaption>
        <p class="font-semibold">Northern Coast</p>
        <p class="text-sm">Weekend destinations</p>
      </figcaption>
    </figure>
  `,
})
export class DestinationMaskExample {}
