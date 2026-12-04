import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { LucideFiles } from '@lucide/angular';
import { DsyStack } from '@ngx-daisy/cdk/stack';

@Component({
  selector: 'demo-travel-documents-example',
  imports: [DsyStack, LucideFiles],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <dsy-stack class="w-full max-w-xs">
      <div class="border-base-300 bg-base-100 rounded-box flex items-center gap-3 border p-4">
        <svg lucideFiles size="20" class="shrink-0" aria-hidden="true"></svg>
        <div class="min-w-0">
          <p class="font-semibold">Travel documents</p>
          <p class="text-sm">3 files for your next trip</p>
        </div>
      </div>
      <div class="border-base-300 bg-base-200 rounded-box border" aria-hidden="true"></div>
      <div class="border-base-300 bg-base-300 rounded-box border" aria-hidden="true"></div>
    </dsy-stack>
  `,
})
export class TravelDocumentsExample {}
