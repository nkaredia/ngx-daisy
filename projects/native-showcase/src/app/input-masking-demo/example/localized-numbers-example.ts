import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  signal,
} from '@angular/core';
import { FormField, form } from '@angular/forms/signals';
import { DsyMaskedInput } from '@ngx-daisy/native/input-mask';
import { currencyMask } from '@ngx-daisy/native/input-mask/currency';
import { numberMask } from '@ngx-daisy/native/input-mask/number';
import { percentageMask } from '@ngx-daisy/native/input-mask/percentage';

@Component({
  selector: 'app-native-mask-localized-numbers',
  standalone: true,
  imports: [DsyMaskedInput, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout>
      <Label text="Stock quantity" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="quantity"
        mode="raw"
        [formField]="fields.quantity"
        label="Stock quantity"
        hint="12,34,567"
        keyboardType="integer"
      ></TextField>
      <Label
        [text]="'Raw quantity: ' + (model().quantity || 'empty')"
        class="text-sm mt-1 mb-4"
      ></Label>

      <Label text="Invoice amount in euros" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="amount"
        mode="typed"
        [formField]="fields.amount"
        label="Invoice amount in euros"
        hint="1.234,50 €"
        autocorrect="false"
      ></TextField>
      <Label
        [text]="'Typed amount: ' + (model().amount ?? 'empty')"
        class="text-sm mt-1 mb-4"
      ></Label>

      <Label text="Sales tax rate" class="font-semibold mb-1"></Label>
      <TextField
        dsyMaskedInput
        [mask]="rate"
        mode="typed"
        [formField]="fields.rate"
        label="Sales tax rate"
        hint="12.5%"
        keyboardType="decimal"
      ></TextField>
      <Label [text]="'Typed rate: ' + (model().rate ?? 'empty')" class="text-sm mt-1"></Label>
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeMaskLocalizedNumbersExample {
  readonly quantity = numberMask({
    locale: 'en-IN',
    allowNegative: false,
    maximumFractionDigits: 0,
  });
  readonly amount = currencyMask({ locale: 'de-DE', currency: 'EUR', allowNegative: false });
  readonly rate = percentageMask({ locale: 'en-US', allowNegative: false });
  readonly model = signal<{ quantity: string; amount: number | null; rate: number | null }>({
    quantity: '',
    amount: null,
    rate: null,
  });
  readonly fields = form(this.model);
}
