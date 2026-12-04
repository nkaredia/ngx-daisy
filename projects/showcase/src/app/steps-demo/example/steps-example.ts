import { LucideCheck } from '@lucide/angular';
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyStepper, DsyStepperStep } from '@ngx-daisy/cdk/steps';

@Component({
  selector: 'demo-steps-example',
  standalone: true,
  imports: [LucideCheck, DsyStepper, DsyStepperStep],
  host: { class: 'block w-full' },
  template: `
    <p class="mb-3 text-sm">Workspace details are saved. Contact details are in progress.</p>
    <ng-template #done>
      <svg lucideCheck size="1em" class="inline-block" aria-hidden="true"></svg>
    </ng-template>
    <dsy-steps mode="progress" orientation="vertical" aria-label="Workspace setup status">
      <dsy-step label="Name" color="primary" [marker]="done" />
      <dsy-step label="Contact" color="primary" current />
      <dsy-step label="Review" />
    </dsy-steps>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class StepsExample {}
