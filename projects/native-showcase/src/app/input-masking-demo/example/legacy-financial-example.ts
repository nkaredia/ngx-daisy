import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { presetMask, type DsyInputMaskPreset } from '@ngx-daisy/core/input-mask/presets';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-legacy-financial',
  standalone: true,
  imports: [DsyMaskedInput],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      @for (field of fields; track field.preset) {
        <StackLayout class="mb-3">
          <Label [text]="field.label" class="font-semibold mb-1"></Label>
          <TextField
            dsyMaskedInput
            [mask]="field.mask"
            [value]="field.sample"
            [label]="field.label"
            [keyboardType]="field.keyboard"
            autocorrect="false"
          ></TextField>
        </StackLayout>
      }
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeLegacyFinancialMasksExample {
  readonly fields = (
    [
      { preset: 'ssn-us', label: 'US SSN', sample: '000000000', keyboard: 'integer' },
      {
        preset: 'card-number',
        label: 'Test card number',
        sample: '4111111111111111',
        keyboard: 'integer',
      },
      { preset: 'card-expiry', label: 'Card expiry', sample: '0928', keyboard: 'integer' },
      { preset: 'card-cvc', label: 'Card security code', sample: '123', keyboard: 'integer' },
      {
        preset: 'iban',
        label: 'Example IBAN',
        sample: 'GB82WEST12345698765432',
        keyboard: 'default',
      },
    ] satisfies {
      preset: DsyInputMaskPreset;
      label: string;
      sample: string;
      keyboard: 'default' | 'integer' | 'phone';
    }[]
  ).map((field) => ({ ...field, mask: presetMask(field.preset) }));
}
