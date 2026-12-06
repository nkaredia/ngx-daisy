import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-asset-tag',
  standalone: true,
  imports: [DsyMaskedInput, DsyFormField, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyFormField
      label="Asset tag"
      hint="Enter the two letters and four numbers printed on the device."
    >
      <TextField
        dsyMaskedInput
        [mask]="assetTag"
        mode="raw"
        autocapitalizationType="allCharacters"
        hint="AB-1234"
        [formField]="fields.tag"
      ></TextField>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskAssetTagExample {
  readonly assetTag = patternMask({ pattern: 'AA-####' });
  readonly fields = form(signal({ tag: '' }));
}
