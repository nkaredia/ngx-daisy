import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyCountdown } from '@ngx-daisy/cdk/countdown';

@Component({
  selector: 'demo-workshop-countdown',
  imports: [DsyCountdown],
  template: `
    <div class="text-center">
      <p class="pb-2 font-semibold">Workshop begins in</p>
      <div class="flex flex-wrap justify-center gap-4">
        <div>
          <dsy-countdown [value]="8" [digits]="2" class="text-5xl" />
          <p class="text-sm">minutes</p>
        </div>
        <div>
          <dsy-countdown [value]="5" [digits]="2" class="text-5xl" />
          <p class="text-sm">seconds</p>
        </div>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class WorkshopCountdown {}
