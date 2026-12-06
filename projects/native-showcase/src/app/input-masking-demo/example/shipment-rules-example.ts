import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { dynamicMask } from '@ngx-daisy/core/input-mask/dynamic';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';
import { predicateMask } from '@ngx-daisy/core/input-mask/predicate';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-shipment-rules',
  standalone: true,
  imports: [DsyMaskedInput, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label text="Shipment label" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="shipment"
        [formField]="fields.shipment"
        label="Shipment label"
        hint="AB-1234 or 123-456"
        autocorrect="false"
        class="mb-1"
      ></TextField>
      <Label
        text="The first character determines the format."
        textWrap="true"
        class="text-sm mb-4"
      ></Label>
      <Label text="Dock reference" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="dock"
        [formField]="fields.dock"
        label="Dock reference"
        hint="A4-WEST"
        autocapitalizationType="allCharacters"
        autocorrect="false"
      ></TextField>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskShipmentRulesExample {
  private readonly numeric = patternMask({ pattern: '###-###' });
  private readonly alphanumeric = patternMask({ pattern: 'AA-####' });
  readonly shipment = dynamicMask((draft) =>
    /^\d/.test(draft) ? this.numeric : this.alphanumeric,
  );
  readonly dock = predicateMask(/[A-Z0-9-]{0,12}/);
  readonly fields = form(signal({ shipment: '', dock: '' }));
}
