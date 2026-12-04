import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyDivider } from '@ngx-daisy/cdk/divider';

@Component({
  selector: 'demo-order-summary-example',
  imports: [DsyDivider],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="border-base-300 bg-base-100 rounded-box w-full max-w-xs border p-4">
      <p class="font-semibold">Order summary</p>
      <dl class="mt-2 flex justify-between gap-4 text-sm">
        <dt>Canvas tote</dt>
        <dd>$24.00</dd>
      </dl>
      <dsy-divider class="my-2" />
      <dl class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-sm">
        <dt>Delivery</dt>
        <dd>$4.00</dd>
        <dt class="font-semibold">Total</dt>
        <dd class="font-semibold">$28.00</dd>
      </dl>
    </div>
  `,
})
export class OrderSummaryExample {}
