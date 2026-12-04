import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';

@Component({
  selector: 'demo-mask-start-example',
  imports: [DsyFormField, DsyHint, DsyInput, DsyInputMask, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full max-w-sm' },
  template: `
    <dsy-form-field label="Pickup code">
      <input
        dsyInput
        [dsyInputMask]="pickupCode"
        [formField]="fields.pickupCode"
        autocomplete="off"
        class="w-full"
      />
      <dsy-hint>Type PK2048 to see it formatted as PK-2048.</dsy-hint>
    </dsy-form-field>
    <p class="mt-2 text-sm">Form value: {{ fields.pickupCode().value() || 'Empty' }}</p>
  `,
})
export class MaskStartExample {
  protected readonly pickupCode = patternMask({ pattern: 'AA-####' });
  private readonly model = signal({ pickupCode: '' });
  protected readonly fields = form(this.model);
}
