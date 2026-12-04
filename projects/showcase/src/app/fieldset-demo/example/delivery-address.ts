import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFieldset, DsyLegend } from '@ngx-daisy/cdk/fieldset';
import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';

@Component({
  selector: 'demo-delivery-address',
  imports: [DsyFieldset, DsyFormField, DsyInput, DsyLegend, FormField],
  host: { class: 'block w-full max-w-sm' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <fieldset dsyFieldset class="rounded-box border border-base-300 p-3">
      <legend dsyLegend>Delivery address</legend>
      <dsy-form-field label="City">
        <input dsyInput autocomplete="address-level2" [formField]="fields.city" />
      </dsy-form-field>
      <dsy-form-field label="Postal code">
        <input dsyInput autocomplete="postal-code" [formField]="fields.postalCode" />
      </dsy-form-field>
    </fieldset>
  `,
})
export class DeliveryAddress {
  private readonly address = signal({ city: '', postalCode: '' });
  protected readonly fields = form(this.address);
}
