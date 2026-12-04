import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyTextarea } from '@ngx-daisy/cdk/textarea';

@Component({
  selector: 'demo-delivery-notes',
  imports: [DsyFormField, DsyHint, DsyTextarea, FormField],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <dsy-form-field label="Delivery instructions">
      <textarea
        dsyTextarea
        autosize
        [minRows]="2"
        [maxRows]="5"
        [formField]="delivery.notes"
      ></textarea>
      <dsy-hint>Include an entrance or drop-off location.</dsy-hint>
    </dsy-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DeliveryNotes {
  protected readonly delivery = form(signal({ notes: 'Leave the package at the front desk.' }));
}
