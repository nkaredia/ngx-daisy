import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyAlert } from '@ngx-daisy/cdk/alert';
import { LucideTriangleAlert } from '@lucide/angular';

@Component({
  selector: 'demo-payment-alert',
  imports: [DsyAlert, LucideTriangleAlert],
  template: `
    <dsy-alert color="warning" announcement="off">
      <svg lucideTriangleAlert size="1em" aria-hidden="true"></svg>
      <div>
        <p class="font-semibold">Your card expires this month</p>
        <p class="text-sm">Update your payment details before your next invoice.</p>
      </div>
    </dsy-alert>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class PaymentAlert {}
