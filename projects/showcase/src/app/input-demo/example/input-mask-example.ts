import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField, pattern } from '@angular/forms/signals';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput, DsyInputMask } from '@ngx-daisy/cdk/input';

@Component({
  selector: 'demo-input-mask-example',
  imports: [DsyError, DsyFormField, DsyHint, DsyInput, DsyInputMask, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="grid min-w-0 gap-4">
      <dsy-form-field label="Phone number">
        <input
          dsyInput
          dsyInputMask="phone-us"
          [formField]="fields.phone"
          type="tel"
          autocomplete="tel-national"
          class="w-full"
        />
        <dsy-hint>Use a 10-digit number, such as (202) 555-0146.</dsy-hint>
        <dsy-error>Enter a complete 10-digit number.</dsy-error>
      </dsy-form-field>
      <dsy-form-field label="Canadian postal code">
        <input
          dsyInput
          dsyInputMask="postal-ca"
          [formField]="fields.postalCode"
          type="text"
          autocomplete="postal-code"
          class="w-full"
        />
        <dsy-hint>Use letters and numbers, such as K1A 0B1.</dsy-hint>
      </dsy-form-field>
      <dsy-form-field label="Pickup reference">
        <input
          dsyInput
          [dsyInputMask]="{ pattern: 'AA-####' }"
          [formField]="fields.reference"
          type="text"
          class="w-full"
        />
        <dsy-hint>Use two letters followed by four digits, such as PK-2048.</dsy-hint>
      </dsy-form-field>
      <dl
        class="grid gap-1 rounded-field bg-base-200 p-3 text-sm sm:grid-cols-[auto_1fr] sm:gap-x-4"
      >
        <dt>Phone value</dt>
        <dd class="font-mono">{{ model().phone || '—' }}</dd>
        <dt>Postal code value</dt>
        <dd class="font-mono">{{ model().postalCode || '—' }}</dd>
        <dt>Reference value</dt>
        <dd class="font-mono">{{ model().reference || '—' }}</dd>
      </dl>
    </div>
  `,
})
export class InputMaskExample {
  protected readonly model = signal({ phone: '', postalCode: '', reference: '' });
  protected readonly fields = form(this.model, (path) => {
    pattern(path.phone, /^\([0-9]{3}\) [0-9]{3}-[0-9]{4}$/);
  });
}
