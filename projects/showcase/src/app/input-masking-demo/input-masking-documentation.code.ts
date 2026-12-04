import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'input-masking',
  entryPoint: '@ngx-daisy/cdk/input-mask',
  summary: 'Apply a formatter to a native text input, telephone input or textarea.',
  usage: [
    'Choose a preset by name for common fixed formats, or use a formatter object for a custom pattern, locale, country or editable draft rule.',
    'Set inputmode and autocomplete for the purpose of the field. Give users a visible example of the expected format.',
  ],
  angular: [
    'Bind the mask with dsyInputMask. Use either the formatter directive or the compatibility directive on each field. The compatibility directive from the input or presets entry point also accepts preset names.',
    'Signal Forms, Reactive Forms and ngModel receive the formatted string by default. Import DsyInputMaskValue from the forms entry point for raw text or typed values.',
    'Angular Forms owns validation. Check completeness, calendar validity, address ranges and checksums in the form when the field requires them.',
  ],
  styling: [
    'Pair the mask directive with DsyInput, DsyTextarea or native field styling. Use a form field to display hints and validation errors with the active daisyUI theme.',
  ],
  accessibility: [
    'Keep a visible label and associate format hints and errors with the field. Use a hint with an example rather than a placeholder alone.',
    'Preserve native editing and focus behavior. For a number mask, choose the input mode that lets users enter the separators the format expects.',
  ],
  apiNotes: [
    {
      name: 'dsyInputMask',
      description:
        'Available presets include phone-us, phone-uk, phone-international, date-iso, date-us, date-eu, time-24h, time-seconds, zip-us, postal-ca, ssn-us, card-number, card-expiry, card-cvc, and iban.',
    },
    {
      name: 'Custom mask pattern',
      description:
        'Pass a configuration such as { pattern: "AA-####" }. Use # for an ASCII digit, A for an ASCII letter, and * for either. A backslash treats the next character as a literal.',
    },
    {
      name: 'Dynamic and predicate formatters',
      description:
        'Import dynamicMask from @ngx-daisy/cdk/input-mask/dynamic to choose a formatter from the draft value. Import predicateMask from @ngx-daisy/cdk/input-mask/predicate to accept drafts that match a regular expression or pass a function. Allow partial values so the field stays editable.',
    },
    {
      name: 'Editable value',
      description:
        'Use getDsyInputMaskEditableValue(value, formatter) from @ngx-daisy/cdk/input-mask to read editable characters while skipping fixed formatting. To bind raw text to the form model, use dsyInputMaskValue="raw".',
    },
    {
      name: 'dsyInputMaskValue',
      description:
        'Import DsyInputMaskValue from @ngx-daisy/cdk/input-mask/forms alongside DsyInputMask. Use dsyInputMaskValue="raw" for editable text or dsyInputMaskValue="typed" with a formatter that supports typed values. A model update or reset formats the input again.',
    },
    {
      name: 'Typed numbers and dates',
      description:
        'Numeric formatters store a number in typed mode. Currency uses major units and percentages use percentage points. Import dateMask from @ngx-daisy/cdk/input-mask/date for an ISO date that stores a Date at midnight UTC. Empty values and date drafts that cannot be parsed store null.',
    },
    {
      name: 'Locale-aware formatters',
      description:
        'Import DsyInputMask from @ngx-daisy/cdk/input-mask and bind a formatter to [dsyInputMask]. Import numberMask, currencyMask, or percentageMask from the matching number, currency, or percentage entry point. Enter 12.5 to get 12.5% with a US locale.',
    },
    {
      name: 'Pattern formatters',
      description:
        'Import uuidMask, macAddressMask, or hexColorMask from the matching uuid, mac-address, or hex-color entry point. To build your own formatter, import patternMask from @ngx-daisy/cdk/input-mask/pattern. Define a token with a regular expression and wrap an optional group in brackets, as in HH[-####].',
    },
    {
      name: 'Variable-length formatters',
      description:
        'Import ipv4Mask from @ngx-daisy/cdk/input-mask/ipv4. Typing past three digits starts the next octet with a dot. For shorter octets, type the dots yourself. Paste up to 12 digits without dots or use dotted notation with up to three digits per octet. The mask rejects letters, excess digits, and dotted pastes with an overlong octet. Import ukPostcodeMask from @ngx-daisy/cdk/input-mask/uk-postcode to capitalize and space a postcode. Form validators check completed addresses and postcode syntax.',
    },
    {
      name: 'Country-aware formatters',
      description:
        'Import phoneMask from @ngx-daisy/cdk/input-mask/phone or postalCodeMask from @ngx-daisy/cdk/input-mask/postal-code. Pass a two-letter country code such as US or GB. The phone formatter uses an explicit + calling code when present. Use form validators to check completeness and validity.',
    },
    {
      name: 'IBAN and card number formatters',
      description:
        'Import ibanMask from @ngx-daisy/cdk/input-mask/iban or cardNumberMask from @ngx-daisy/cdk/input-mask/card-number. The IBAN prefix selects a country format. Card prefixes select spacing for brands such as American Express. Use form or provider validation for completed values.',
    },
  ],
  files: [
    {
      path: 'masked-phone-example.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { form, FormField, pattern } from '@angular/forms/signals';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyInput, DsyInputMask } from '@ngx-daisy/cdk/input';

@Component({
  selector: 'app-masked-phone-example',
  imports: [DsyError, DsyFormField, DsyHint, DsyInput, DsyInputMask, FormField],
  template: \`
    <dsy-form-field label="Phone number">
      <input dsyInput dsyInputMask="phone-us" type="tel" autocomplete="tel-national" [formField]="fields.phone" />
      <dsy-hint>Use a 10-digit number, such as (202) 555-0146.</dsy-hint>
      <dsy-error>Enter a complete 10-digit number.</dsy-error>
    </dsy-form-field>
  \`,
})
export class MaskedPhoneExample {
  readonly model = signal({ phone: '' });
  readonly fields = form(this.model, (path) => {
    pattern(path.phone, /^\\([0-9]{3}\\) [0-9]{3}-[0-9]{4}$/);
  });
}
`,
    },
    {
      path: 'masked-currency-example.ts',
      language: 'typescript',
      content: `import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { currencyMask } from '@ngx-daisy/cdk/input-mask/currency';

@Component({
  selector: 'app-masked-currency-example',
  imports: [DsyInput, DsyInputMask, FormField],
  template: \`
    <label>
      Amount in euros
      <input dsyInput type="text" inputmode="decimal" lang="de-DE" [dsyInputMask]="euro" [formField]="fields.amount" />
    </label>
  \`,
})
export class MaskedCurrencyExample {
  readonly euro = currencyMask({ locale: 'de-DE', currency: 'EUR' });
  readonly model = signal({ amount: '' });
  readonly fields = form(this.model);
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
