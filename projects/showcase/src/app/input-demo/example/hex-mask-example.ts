import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { hexColorMask } from '@ngx-daisy/cdk/input-mask/hex-color';
import { macAddressMask } from '@ngx-daisy/cdk/input-mask/mac-address';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';
import { uuidMask } from '@ngx-daisy/cdk/input-mask/uuid';

@Component({
  selector: 'demo-hex-mask-example',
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
              [id]="'hex-mask-demo-' + sample.id"
              [dsyInputMask]="sample.mask"
              [formField]="fields[sample.id]"
              type="text"
              autocomplete="off"
              spellcheck="false"
              class="w-full"
            />
            <dsy-hint class="wrap-anywhere">{{ sample.hint }}</dsy-hint>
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
export class HexMaskExample {
  protected readonly samples = [
    {
      id: 'uuid',
      label: 'UUID',
      hint: 'Try 550e8400e29b41d4a716446655440000.',
      mask: uuidMask(),
    },
    {
      id: 'mac',
      label: 'MAC address',
      hint: 'Try 02005e100001.',
      mask: macAddressMask(),
    },
    {
      id: 'color',
      label: 'Hex color',
      hint: 'Try f369ab or #a7f8.',
      mask: hexColorMask(),
    },
    {
      id: 'asset',
      label: 'Asset tag',
      hint: 'Try 3f or 3f-1275.',
      mask: patternMask({ pattern: 'HH[-####]', tokens: { H: /[0-9a-f]/i } }),
    },
  ] as const;
  protected readonly model = signal({ uuid: '', mac: '', color: '', asset: '' });
  protected readonly fields = form(this.model);
}
