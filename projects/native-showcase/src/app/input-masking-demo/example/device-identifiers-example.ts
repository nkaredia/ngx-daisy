import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { hexColorMask } from '@ngx-daisy/core/input-mask/hex-color';
import { macAddressMask } from '@ngx-daisy/core/input-mask/mac-address';
import { uuidMask } from '@ngx-daisy/core/input-mask/uuid';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-device-identifiers',
  standalone: true,
  imports: [DsyMaskedInput, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label text="Device identifier" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="identifier"
        [formField]="fields.identifier"
        label="Device identifier"
        hint="550e8400-e29b-41d4-a716-446655440000"
        autocorrect="false"
        class="mb-4"
      ></TextField>
      <Label text="Hardware address" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="hardwareAddress"
        [formField]="fields.hardware"
        label="Hardware address"
        hint="00:00:5e:00:53:01"
        autocorrect="false"
        class="mb-4"
      ></TextField>
      <Label text="Inventory label color" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="labelColor"
        [formField]="fields.color"
        label="Inventory label color"
        hint="#336699"
        autocorrect="false"
      ></TextField>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskDeviceIdentifiersExample {
  readonly identifier = uuidMask();
  readonly hardwareAddress = macAddressMask();
  readonly labelColor = hexColorMask();
  readonly fields = form(signal({ identifier: '', hardware: '', color: '' }));
}
