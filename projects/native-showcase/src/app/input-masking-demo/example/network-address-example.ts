import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { ipv4Mask } from '@ngx-daisy/core/input-mask/ipv4';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';

@Component({
  selector: 'app-native-mask-network-address',
  standalone: true,
  imports: [DsyMaskedInput, DsyFormField, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyFormField
      label="Router address"
      hint="Type an IPv4 address or paste one with dots."
    >
      <TextField
        dsyMaskedInput
        [mask]="address"
        keyboardType="number"
        autocorrect="false"
        autocapitalizationType="none"
        hint="192.168.1.1"
        [formField]="fields.router"
      ></TextField>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskNetworkExample {
  readonly address = ipv4Mask();
  readonly fields = form(signal({ router: '' }));
}
