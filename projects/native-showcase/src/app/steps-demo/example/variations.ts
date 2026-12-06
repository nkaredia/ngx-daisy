import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyStep, DsySteps } from '@ngx-daisy/native/steps';

@Component({
  selector: 'app-steps-variations',
  standalone: true,
  imports: [DsySteps, DsyStep],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsySteps mode="progress" orientation="vertical" label="Shipment progress">
      <StackLayout dsyStep label="Confirmed" completed dsyColor="success"></StackLayout>
      <StackLayout dsyStep label="Packed" current></StackLayout>
      <StackLayout dsyStep label="Delivered"></StackLayout>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeStepsVariations {}
