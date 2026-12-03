import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask, getDsyInputMaskEditableValue } from '@ngx-daisy/cdk/input-mask';
import { dynamicMask } from '@ngx-daisy/cdk/input-mask/dynamic';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';
import { predicateMask } from '@ngx-daisy/cdk/input-mask/predicate';
import { DsyTextarea } from '@ngx-daisy/cdk/textarea';

const numericCode = patternMask({ pattern: '###-###' });
const prefixedCode = patternMask({ pattern: 'AA-####' });

@Component({
  selector: 'demo-custom-mask-example',
  imports: [DsyFormField, DsyHint, DsyInput, DsyInputMask, DsyTextarea, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full min-w-0' },
  template: `
    <div class="grid gap-3 @min-[32rem]:grid-cols-2">
      <div class="min-w-0">
        <dsy-form-field label="Shipment code">
          <input
            dsyInput
            id="custom-mask-demo-code"
            [dsyInputMask]="codeMask"
            [formField]="fields.code"
            type="text"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            class="w-full"
          />
          <dsy-hint>Try 315428 or AB1234. The first character chooses the format.</dsy-hint>
        </dsy-form-field>
        <p class="mt-1 text-xs">
          Editable value
          <code class="wrap-anywhere rounded-field bg-base-200 px-1">{{
            editableCode() || '—'
          }}</code>
        </p>
      </div>
      <div class="min-w-0">
        <dsy-form-field label="Related codes">
          <textarea
            dsyTextarea
            id="custom-mask-demo-related"
            [dsyInputMask]="relatedMask"
            [formField]="fields.related"
            rows="2"
            autocapitalize="off"
            spellcheck="false"
            class="w-full"
          ></textarea>
          <dsy-hint>Enter one code per line. Use letters, digits, and hyphens.</dsy-hint>
        </dsy-form-field>
      </div>
    </div>
  `,
})
export class CustomMaskExample {
  protected readonly codeMask = dynamicMask((value) =>
    /^[^a-z0-9]*[a-z]/i.test(value) ? prefixedCode : numericCode,
  );
  protected readonly relatedMask = predicateMask(/[a-z0-9\n-]*/i);
  protected readonly model = signal({ code: '', related: '' });
  protected readonly fields = form(this.model);
  protected readonly editableCode = computed(() =>
    getDsyInputMaskEditableValue(this.model().code, this.codeMask),
  );
}
