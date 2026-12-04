import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyBadge } from '@ngx-daisy/cdk/badge';

@Component({
  selector: 'demo-release-approvals',
  imports: [DsyBadge],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <ul
      aria-label="Release approvals"
      class="divide-y divide-base-300 rounded-box border border-base-300 bg-base-100 text-sm"
    >
      <li class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
        <span>Release notes</span>
        <span dsyBadge color="success">Approved</span>
      </li>
      <li class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
        <span>Billing emails</span>
        <span dsyBadge color="warning">In review</span>
      </li>
      <li class="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-3 py-2">
        <span>Payment tests</span>
        <span dsyBadge color="error">Blocked</span>
      </li>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ReleaseApprovals {}
