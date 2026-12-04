import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { currencyMask } from '@ngx-daisy/cdk/input-mask/currency';
import { numberMask } from '@ngx-daisy/cdk/input-mask/number';
import { percentageMask } from '@ngx-daisy/cdk/input-mask/percentage';

@Component({
  selector: 'demo-numeric-mask-example',
  imports: [DsyFormField, DsyHint, DsyInput, DsyInputMask, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full min-w-0' },
  template: `
    <div
      class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,7.5rem),1fr))] gap-3 @min-[32rem]:grid-cols-[repeat(auto-fit,minmax(11rem,1fr))]"
    >
      @for (sample of samples; track sample.id) {
        <div class="min-w-0">
          <dsy-form-field [label]="sample.label">
            <input
              dsyInput
              [id]="'numeric-mask-demo-' + sample.id"
              [dsyInputMask]="sample.mask"
              [formField]="fields[sample.id]"
              [attr.lang]="sample.locale"
              type="text"
              inputmode="decimal"
              autocomplete="off"
              class="w-full"
            />
            <dsy-hint>Try {{ sample.example }}.</dsy-hint>
          </dsy-form-field>
          <p class="mt-1 text-xs">
            Form value
            <code class="wrap-anywhere rounded-field bg-base-200 px-1">{{
              model()[sample.id] || '—'
            }}</code>
          </p>
        </div>
      }
    </div>
  `,
})
export class NumericMaskExample {
  protected readonly samples = [
    {
      id: 'number',
      label: 'Number (India)',
      locale: 'en-IN',
      example: '1234567.89',
      mask: numberMask({ locale: 'en-IN' }),
    },
    {
      id: 'currency',
      label: 'Amount in euros (Germany)',
      locale: 'de-DE',
      example: '1234,56',
      mask: currencyMask({ locale: 'de-DE', currency: 'EUR' }),
    },
    {
      id: 'percentage',
      label: 'Percentage (US)',
      locale: 'en-US',
      example: '12.5',
      mask: percentageMask({ locale: 'en-US' }),
    },
  ] as const;
  protected readonly model = signal({ number: '', currency: '', percentage: '' });
  protected readonly fields = form(this.model);
}
