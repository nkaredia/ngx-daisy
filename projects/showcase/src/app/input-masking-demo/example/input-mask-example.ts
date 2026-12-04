import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { form, FormField, pattern } from '@angular/forms/signals';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput, DsyInputMask, type DsyInputMaskPreset } from '@ngx-daisy/cdk/input';

type SampleId = DsyInputMaskPreset | 'reference';

interface MaskSample {
  id: SampleId;
  label: string;
  example: string;
  inputMode?: 'numeric' | 'tel';
}

const samples: readonly MaskSample[] = [
  { id: 'phone-us', label: 'US phone number', example: '(202) 555-0146', inputMode: 'tel' },
  { id: 'phone-uk', label: 'UK phone number', example: '020 7946 0958', inputMode: 'tel' },
  {
    id: 'phone-international',
    label: 'International phone number',
    example: '+442079460958',
    inputMode: 'tel',
  },
  { id: 'date-iso', label: 'ISO date', example: '2026-12-31', inputMode: 'numeric' },
  { id: 'date-us', label: 'US date', example: '12/31/2026', inputMode: 'numeric' },
  { id: 'date-eu', label: 'Day-first date', example: '31/12/2026', inputMode: 'numeric' },
  { id: 'time-24h', label: '24-hour time', example: '17:30', inputMode: 'numeric' },
  { id: 'time-seconds', label: 'Time with seconds', example: '17:30:45', inputMode: 'numeric' },
  { id: 'zip-us', label: 'US ZIP code', example: '12345 or 12345-6789', inputMode: 'numeric' },
  { id: 'postal-ca', label: 'Canadian postal code', example: 'K1A 0B1' },
  {
    id: 'ssn-us',
    label: 'US Social Security number',
    example: '000-00-0000',
    inputMode: 'numeric',
  },
  { id: 'iban', label: 'IBAN', example: 'GB00 TEST 0000 0000 0000 00' },
  {
    id: 'card-number',
    label: 'Card number',
    example: '4111 1111 1111 1111',
    inputMode: 'numeric',
  },
  { id: 'card-expiry', label: 'Card expiry', example: '12/30', inputMode: 'numeric' },
  { id: 'card-cvc', label: 'Card security code', example: '123 or 1234', inputMode: 'numeric' },
  { id: 'reference', label: 'Pickup reference', example: 'PK-2048' },
];

@Component({
  selector: 'demo-input-mask-example',
  imports: [DsyError, DsyFormField, DsyHint, DsyInput, DsyInputMask, FormField],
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
              [id]="'mask-demo-' + sample.id"
              [dsyInputMask]="sample.id === 'reference' ? referenceMask : sample.id"
              [formField]="fields[sample.id]"
              [type]="sample.inputMode === 'tel' ? 'tel' : 'text'"
              [attr.inputmode]="sample.inputMode ?? null"
              autocomplete="off"
              class="w-full"
            />
            <dsy-hint>Example: {{ sample.example }}</dsy-hint>
            @if (sample.id === 'phone-us') {
              <dsy-error>Enter a complete 10-digit number.</dsy-error>
            }
          </dsy-form-field>
          <p class="mt-1 text-xs">
            Form value
            <code
              class="wrap-anywhere rounded-field bg-base-200 px-1"
              [attr.data-mask-output]="sample.id"
              >{{ model()[sample.id] || '—' }}</code
            >
          </p>
        </div>
      }
    </div>
  `,
})
export class InputMaskExample {
  protected readonly samples = samples;
  protected readonly referenceMask = { pattern: 'AA-####' };
  protected readonly model = signal(Object.fromEntries(samples.map(({ id }) => [id, ''])));
  protected readonly fields = form(this.model, (path) => {
    pattern(path['phone-us'], /^\([0-9]{3}\) [0-9]{3}-[0-9]{4}$/);
  });
}
