import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField, pattern } from '@angular/forms/signals';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { ipv4Mask } from '@ngx-daisy/cdk/input-mask/ipv4';
import { ukPostcodeMask } from '@ngx-daisy/cdk/input-mask/uk-postcode';

const octet = '(?:0|[1-9][0-9]?|1[0-9]{2}|2[0-4][0-9]|25[0-5])';
const ipv4Address = new RegExp(`^(?:${octet}\\.){3}${octet}$`);
const ukPostcodeShape = /^(?:GIR 0AA|[A-Z]{1,2}[0-9][A-Z0-9]? [0-9][A-Z]{2})$/;

@Component({
  selector: 'demo-variable-mask-example',
  imports: [DsyError, DsyFormField, DsyHint, DsyInput, DsyInputMask, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full min-w-0' },
  template: `
    <div class="grid gap-3 @min-[32rem]:grid-cols-2">
      @for (sample of samples; track sample.id) {
        <div class="min-w-0">
          <dsy-form-field [label]="sample.label">
            <input
              dsyInput
              [id]="'variable-mask-demo-' + sample.id"
              [dsyInputMask]="sample.mask"
              [formField]="fields[sample.id]"
              [attr.autocomplete]="sample.autocomplete"
              type="text"
              spellcheck="false"
              class="w-full"
            />
            <dsy-hint>{{ sample.hint }}</dsy-hint>
            <dsy-error>{{ sample.error }}</dsy-error>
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
export class VariableMaskExample {
  protected readonly samples = [
    {
      id: 'ipv4',
      label: 'IPv4 address',
      hint: 'Try typing 192168100254. The next digit starts a new group after three digits. Type dots after shorter groups, as in 192.0.2.7.',
      error: 'Enter four numbers from 0 to 255, separated by dots, with no leading zeroes.',
      mask: ipv4Mask(),
      autocomplete: 'off',
    },
    {
      id: 'postcode',
      label: 'UK postcode',
      hint: 'Try sw1a1aa or m11ae.',
      error: 'Enter a complete UK postcode, such as SW1A 1AA.',
      mask: ukPostcodeMask(),
      autocomplete: 'postal-code',
    },
  ] as const;
  protected readonly model = signal({ ipv4: '', postcode: '' });
  protected readonly fields = form(this.model, (path) => {
    pattern(path.ipv4, ipv4Address);
    pattern(path.postcode, ukPostcodeShape);
  });
}
