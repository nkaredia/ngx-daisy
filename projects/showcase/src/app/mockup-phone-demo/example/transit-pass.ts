import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyMockupPhone } from '@ngx-daisy/cdk/mockup-phone';

@Component({
  selector: 'demo-transit-pass',
  imports: [DsyMockupPhone],
  host: { class: 'block w-full max-w-64' },
  template: `
    <dsy-mockup-phone displayClass="w-full bg-base-100">
      <section
        class="grid h-full min-h-64 content-start gap-3 px-4 pt-16 pb-8"
        aria-label="Transit day pass"
      >
        <p class="text-sm">City Transit</p>
        <div class="rounded-box bg-base-200 p-3">
          <h4 class="text-lg font-semibold">Day pass</h4>
          <p class="text-sm">All zones</p>
        </div>
        <p class="text-sm">Valid until <time datetime="23:59">11:59 PM</time> today.</p>
      </section>
    </dsy-mockup-phone>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TransitPass {}
