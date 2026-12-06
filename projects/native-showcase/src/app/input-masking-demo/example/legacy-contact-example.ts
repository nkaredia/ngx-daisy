import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { presetMask, type DsyInputMaskPreset } from '@ngx-daisy/core/input-mask/presets';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-legacy-contact',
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
export class NativeLegacyContactMasksExample {
  readonly fields = (
    [
      { preset: 'phone-us', label: 'US phone', sample: '2025550123', keyboard: 'phone' },
      { preset: 'phone-uk', label: 'UK phone', sample: '02079460123', keyboard: 'phone' },
      {
        preset: 'phone-international',
        label: 'International phone',
        sample: '+12025550123',
        keyboard: 'phone',
      },
      { preset: 'zip-us', label: 'US ZIP code', sample: '941051234', keyboard: 'integer' },
      { preset: 'postal-ca', label: 'Canadian postal code', sample: 'k1a0b1', keyboard: 'default' },
    ] satisfies {
      preset: DsyInputMaskPreset;
      label: string;
      sample: string;
      keyboard: 'default' | 'integer' | 'phone';
    }[]
  ).map((field) => ({ ...field, mask: presetMask(field.preset) }));
}
