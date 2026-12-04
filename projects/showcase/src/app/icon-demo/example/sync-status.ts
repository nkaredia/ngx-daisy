import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { LucideCheck } from '@lucide/angular';
import { DsyIcon } from '@ngx-daisy/cdk/icon';

@Component({
  selector: 'demo-icon-sync-status',
  imports: [DsyIcon, LucideCheck],
  template: `
    <p class="flex items-center gap-2">
      <dsy-icon color="success" size="1.25rem">
        <svg lucideCheck aria-hidden="true"></svg>
      </dsy-icon>
      <span>Sync complete</span>
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class SyncStatus {}
