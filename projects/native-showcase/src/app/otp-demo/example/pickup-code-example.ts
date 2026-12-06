import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form, pattern, required } from '@angular/forms/signals';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import { DsyOtp } from '@ngx-daisy/native/otp';

@Component({
  selector: 'app-pickup-code-example',
  standalone: true,
  imports: [DsyFormField, DsyOtp, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyFormField
      label="Pickup code"
      hint="Enter the four digits from your order email."
    >
      <GridLayout dsyOtp [formField]="pickup.code" [length]="4" joined />
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativePickupCodeExample {
  private readonly order = signal({ code: '' });
  readonly pickup = form(this.order, (field) => {
    required(field.code, { message: 'Enter the pickup code.' });
    pattern(field.code, /^[0-9]{4}$/, { message: 'Enter all four digits.' });
  });
}
