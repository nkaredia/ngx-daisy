import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyLoader } from '@ngx-daisy/cdk/loader';

@Component({
  selector: 'demo-inventory-refresh',
  imports: [DsyButton, DsyLoader],
  template: `
    <div class="grid justify-items-start gap-3">
      <button dsyButton type="button" (click)="checking.set(!checking())">
        {{ checking() ? 'Finish refresh' : 'Refresh inventory' }}
      </button>
      <dsy-loader [active]="checking()" aria-label="Checking stock" showLabel />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class InventoryRefresh {
  protected readonly checking = signal(false);
}
