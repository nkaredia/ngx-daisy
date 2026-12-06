import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { phoneMask } from '@ngx-daisy/core/input-mask/phone';
import { postalCodeMask } from '@ngx-daisy/core/input-mask/postal-code';
import { ukPostcodeMask } from '@ngx-daisy/core/input-mask/uk-postcode';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-contact-formats',
  standalone: true,
  imports: [DsyMaskedInput, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label text="Support phone in the UK" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="phone"
        [formField]="fields.phone"
        label="Support phone in the UK"
        hint="020 7946 0123"
        keyboardType="phone"
        class="mb-4"
      ></TextField>
      <Label text="London office postcode" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="londonPostcode"
        [formField]="fields.london"
        label="London office postcode"
        hint="SW1A 1AA"
        autocorrect="false"
        class="mb-4"
      ></TextField>
      <Label text="Ottawa office postal code" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="ottawaPostal"
        [formField]="fields.ottawa"
        label="Ottawa office postal code"
        hint="K1A 0B1"
        autocorrect="false"
      ></TextField>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskContactFormatsExample {
  readonly phone = phoneMask({ country: 'GB' });
  readonly londonPostcode = ukPostcodeMask();
  readonly ottawaPostal = postalCodeMask({ country: 'CA' });
  readonly fields = form(signal({ phone: '', london: '', ottawa: '' }));
}
