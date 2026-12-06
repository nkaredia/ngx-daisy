import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { cardNumberMask } from '@ngx-daisy/core/input-mask/card-number';
import { ibanMask } from '@ngx-daisy/core/input-mask/iban';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-payment-references',
  standalone: true,
  imports: [DsyMaskedInput, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label text="Test card number" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="card"
        [formField]="fields.card"
        label="Test card number"
        hint="4111 1111 1111 1111"
        keyboardType="integer"
        class="mb-4"
      ></TextField>
      <Label text="Example IBAN" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="iban"
        [formField]="fields.bank"
        label="Example IBAN"
        hint="GB82 WEST 1234 5698 7654 32"
        autocorrect="false"
      ></TextField>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskPaymentReferencesExample {
  readonly card = cardNumberMask();
  readonly iban = ibanMask();
  readonly fields = form(signal({ card: '', bank: '' }));
}
