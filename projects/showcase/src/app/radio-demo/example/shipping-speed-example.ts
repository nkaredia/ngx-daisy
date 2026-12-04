import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyRadioButton, DsyRadioGroup } from '@ngx-daisy/cdk/radio';

@Component({
  selector: 'demo-shipping-speed-example',
  imports: [FormField, DsyFormField, DsyRadioGroup, DsyRadioButton],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <dsy-form-field label="Shipping speed">
      <dsy-radio-group [formField]="fields.shipping">
        <dsy-radio-button value="standard">Standard · 3–5 days</dsy-radio-button>
        <dsy-radio-button value="express">Express · 1–2 days</dsy-radio-button>
      </dsy-radio-group>
    </dsy-form-field>
    <p class="mt-3 text-sm">
      {{
        order().shipping === 'express'
          ? 'Express shipping selected.'
          : 'Standard shipping selected.'
      }}
    </p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ShippingSpeedExample {
  protected readonly order = signal({ shipping: 'standard' });
  protected readonly fields = form(this.order);
}
