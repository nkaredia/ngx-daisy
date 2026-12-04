import { CdkStep } from '@angular/cdk/stepper';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  input,
  type TemplateRef,
  ViewEncapsulation,
} from '@angular/core';
import type { DsyStep } from './steps';

@Component({
  selector: 'dsy-step, dsy-stepper-step',
  standalone: true,
  providers: [{ provide: CdkStep, useExisting: DsyStepperStep }],
  host: { hidden: '' },
  template: `<ng-template><ng-content /></ng-template>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyStepperStep extends CdkStep {
  /** Indicator color in progress mode. */
  readonly color = input<ReturnType<DsyStep['color']>>('inherit');
  /** Marks this milestone as current in progress mode. */
  readonly current = input(false, { transform: booleanAttribute });
  /** Decorative marker content in progress mode. */
  readonly marker = input<TemplateRef<unknown> | null>(null);
}
