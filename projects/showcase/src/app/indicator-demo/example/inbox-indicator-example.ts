import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { LucideInbox } from '@lucide/angular';
import { DsyBadge } from '@ngx-daisy/cdk/badge';
import { DsyIndicator, DsyIndicatorItem } from '@ngx-daisy/cdk/indicator';

@Component({
  selector: 'demo-inbox-indicator-example',
  imports: [DsyIndicator, DsyIndicatorItem, DsyBadge, LucideInbox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="w-full max-w-xs px-5 py-3">
      <dsy-indicator class="w-full min-w-0">
        <span dsyIndicatorItem dsyBadge color="primary" aria-hidden="true">3</span>
        <div class="border-base-300 rounded-box flex w-full items-center gap-3 border p-4">
          <svg lucideInbox size="20" class="shrink-0" aria-hidden="true"></svg>
          <div class="min-w-0">
            <p class="font-semibold">Team inbox</p>
            <p class="text-sm">Messages from your team</p>
            <span class="sr-only">3 unread messages</span>
          </div>
        </div>
      </dsy-indicator>
    </div>
  `,
})
export class InboxIndicatorExample {}
