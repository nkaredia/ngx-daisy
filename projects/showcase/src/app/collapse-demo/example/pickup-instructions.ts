import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyCollapse } from '@ngx-daisy/cdk/collapse';

@Component({
  selector: 'demo-pickup-instructions',
  imports: [DsyCollapse],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <dsy-collapse title="Pickup instructions" indicator="arrow" class="bg-base-100">
      <p>Bring your booking confirmation to the front desk. Pickup is open from 9 am to 6 pm.</p>
    </dsy-collapse>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PickupInstructions {}
