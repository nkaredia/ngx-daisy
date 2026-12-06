import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { presetMask, type DsyInputMaskPreset } from '@ngx-daisy/core/input-mask/presets';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-legacy-date-time',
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
export class NativeLegacyDateTimeMasksExample {
  readonly fields = (
    [
      { preset: 'date-iso', label: 'ISO date', sample: '20261207', keyboard: 'integer' },
      { preset: 'date-us', label: 'US date', sample: '12072026', keyboard: 'integer' },
      { preset: 'date-eu', label: 'European date', sample: '07122026', keyboard: 'integer' },
      { preset: 'time-24h', label: '24-hour time', sample: '1425', keyboard: 'integer' },
      { preset: 'time-seconds', label: 'Time with seconds', sample: '142530', keyboard: 'integer' },
    ] satisfies {
      preset: DsyInputMaskPreset;
      label: string;
      sample: string;
      keyboard: 'default' | 'integer' | 'phone';
    }[]
  ).map((field) => ({ ...field, mask: presetMask(field.preset) }));
}
