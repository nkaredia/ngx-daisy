import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyBrowserToolbar, DsyMockupBrowser } from '@ngx-daisy/cdk/mockup-browser';

@Component({
  selector: 'demo-reports-preview',
  imports: [DsyBrowserToolbar, DsyMockupBrowser],
  host: { class: 'block w-full min-w-0' },
  template: `
    <dsy-mockup-browser class="border border-base-300 bg-base-200">
      <dsy-browser-toolbar aria-hidden="true">
        <div class="input h-auto min-w-0 py-1">
          <span class="truncate">studio.example/reports</span>
        </div>
      </dsy-browser-toolbar>
      <section class="grid gap-2 bg-base-100 p-4" aria-label="Weekly report">
        <p class="text-sm">Weekly report</p>
        <dl>
          <dt>Reviews completed</dt>
          <dd class="text-2xl font-semibold">24</dd>
        </dl>
      </section>
    </dsy-mockup-browser>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ReportsPreview {}
