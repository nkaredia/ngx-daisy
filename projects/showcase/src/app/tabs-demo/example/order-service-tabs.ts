import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyTab, DsyTabPanel, DsyTabs } from '@ngx-daisy/cdk/tabs';

@Component({
  selector: 'demo-order-service-tabs',
  standalone: true,
  imports: [DsyTab, DsyTabPanel, DsyTabs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full max-w-sm' },
  template: `
    <dsy-tabs label="Order support" variant="border">
      <button dsyTab>Pickup</button>
      <button dsyTab>Returns</button>
      <div [dsyTabPanel]="0" class="p-3 text-sm">
        Bring your order number to the collection desk any weekday from 9 am to 5 pm.
      </div>
      <div [dsyTabPanel]="1" class="p-3 text-sm">
        Return unused items within 30 days. Bring your receipt to the service desk.
      </div>
    </dsy-tabs>
  `,
})
export class OrderServiceTabs {}
