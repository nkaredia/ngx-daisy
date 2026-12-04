import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyStatus } from '@ngx-daisy/cdk/status';

@Component({
  selector: 'demo-service-status-list',
  imports: [DsyStatus],
  template: `
    <ul
      role="list"
      aria-label="Service availability"
      class="divide-y divide-base-300 rounded-box border border-base-300 bg-base-100 px-3 text-sm"
    >
      <li class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
        <strong>API gateway</strong>
        <span class="inline-flex items-center gap-2">
          <dsy-status color="success" aria-hidden="true" /> Operational
        </span>
      </li>
      <li class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
        <strong>Webhooks</strong>
        <span class="inline-flex items-center gap-2">
          <dsy-status color="info" aria-hidden="true" /> Maintenance
        </span>
      </li>
    </ul>
  `,
  host: { class: 'block w-full min-w-0 max-w-sm' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ServiceStatusList {}
