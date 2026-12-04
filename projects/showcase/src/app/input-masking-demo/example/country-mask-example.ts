import {
  ChangeDetectionStrategy,
  Component,
  computed,
  linkedSignal,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { phoneMask } from '@ngx-daisy/cdk/input-mask/phone';
import { postalCodeMask } from '@ngx-daisy/cdk/input-mask/postal-code';
import { DsySelect } from '@ngx-daisy/cdk/select';

const countries = [
  {
    code: 'US',
    name: 'United States',
    phone: '2025550146',
    postalCode: '021081234',
    postalInputMode: 'numeric',
  },
  {
    code: 'CA',
    name: 'Canada',
    phone: '4165550123',
    postalCode: 'k1a0b1',
    postalInputMode: 'text',
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    phone: '02079460958',
    postalCode: 'sw1a1aa',
    postalInputMode: 'text',
  },
] as const;
type Country = (typeof countries)[number]['code'];

@Component({
  selector: 'demo-country-mask-example',
  imports: [DsyFormField, DsyHint, DsyInput, DsyInputMask, DsySelect, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'block w-full min-w-0' },
  template: `
    <div class="grid gap-3 @min-[32rem]:grid-cols-2 @min-[45rem]:grid-cols-3">
      <dsy-form-field label="Country">
        <select
          dsySelect
          id="country-mask-demo-country"
          autocomplete="country"
          [formField]="countryField.country"
          class="w-full"
        >
          @for (country of countries; track country.code) {
            <option [value]="country.code">{{ country.name }}</option>
          }
        </select>
        <dsy-hint>Changing the country clears both fields.</dsy-hint>
      </dsy-form-field>
      <div class="min-w-0">
        <dsy-form-field label="Phone number">
          <input
            dsyInput
            id="country-mask-demo-phone"
            type="tel"
            autocomplete="tel"
            [dsyInputMask]="phone()"
            [formField]="fields.phone"
            class="w-full"
          />
          <dsy-hint>Try {{ sample().phone }} or +442079460958.</dsy-hint>
        </dsy-form-field>
        <p class="mt-1 text-xs">
          Form value
          <code class="wrap-anywhere rounded-field bg-base-200 px-1">{{
            model().phone || '—'
          }}</code>
        </p>
      </div>
      <div class="min-w-0">
        <dsy-form-field label="Postal code">
          <input
            dsyInput
            id="country-mask-demo-postal"
            type="text"
            autocomplete="postal-code"
            autocapitalize="characters"
            spellcheck="false"
            [attr.inputmode]="sample().postalInputMode"
            [dsyInputMask]="postalCode()"
            [formField]="fields.postalCode"
            class="w-full"
          />
          <dsy-hint>Try {{ sample().postalCode }}.</dsy-hint>
        </dsy-form-field>
        <p class="mt-1 text-xs">
          Form value
          <code class="wrap-anywhere rounded-field bg-base-200 px-1">{{
            model().postalCode || '—'
          }}</code>
        </p>
      </div>
    </div>
  `,
})
export class CountryMaskExample {
  protected readonly countries = countries;
  private readonly selection = signal<{ country: Country }>({ country: 'US' });
  protected readonly countryField = form(this.selection);
  private readonly country = computed(() => this.selection().country);
  protected readonly sample = computed(
    () => countries.find(({ code }) => code === this.country()) ?? countries[0],
  );
  protected readonly phone = computed(() => phoneMask({ country: this.country() }));
  protected readonly postalCode = computed(() => postalCodeMask({ country: this.country() }));
  protected readonly model = linkedSignal({
    source: this.country,
    computation: () => ({ phone: '', postalCode: '' }),
  });
  protected readonly fields = form(this.model);
}
