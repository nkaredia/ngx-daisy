import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyAccordion } from '@ngx-daisy/cdk/accordion';
import { DsyCollapse } from '@ngx-daisy/cdk/collapse';

@Component({
  selector: 'demo-accordion-order-help',
  imports: [DsyAccordion, DsyCollapse],
  host: { class: 'block w-full' },
  template: `
    <dsy-accordion>
      <dsy-collapse title="Shipping" indicator="arrow" [opened]="true" class="bg-base-200">
        <p>Orders ship within two business days. We’ll email a tracking link when yours is sent.</p>
      </dsy-collapse>
      <dsy-collapse title="Returns" indicator="arrow" class="mt-4 bg-base-200">
        <p>Start a return from your order history within 30 days of delivery.</p>
      </dsy-collapse>
      <dsy-collapse title="Order changes" indicator="arrow" class="mt-4 bg-base-200">
        <p>You can edit the delivery address until the order ships.</p>
      </dsy-collapse>
    </dsy-accordion>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class OrderHelp {}
