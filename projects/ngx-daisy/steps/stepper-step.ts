import { CdkStep } from '@angular/cdk/stepper';
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'dsy-step, dsy-stepper-step',
  standalone: true,
  providers: [{ provide: CdkStep, useExisting: DsyStepperStep }],
  host: { hidden: '' },
  template: `<ng-template><ng-content /></ng-template>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyStepperStep extends CdkStep {}
