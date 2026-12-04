import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'input',
  entryPoint: '@ngx-daisy/cdk/input',
  summary: 'Enter and edit native text, numbers, dates and other supported input values.',
  usage: [
    'Use the native type attribute for email, password, date or number editing. Keep visible labels and provide instructions with a form field instead of using placeholders as labels.',
    'Add DsyInputMask to a text input, telephone input, or textarea to format entries as users type or paste. Give users a format hint and set inputmode or autocomplete for the field’s purpose.',
  ],
  angular: [
    'Native editing, IME, selection and Angular value conversion remain available. Bind one value owner: Signal Forms, Reactive Forms, ngModel, or a supported value model. Do not combine them on the same field. Angular owns validation and disabled state; imports for a forms approach belong in the consuming standalone component.',
    'The form receives the formatted string by default. Opt into raw text or a formatter’s typed value when the model needs a different representation. Use form validators to check required values and application rules.',
  ],
  styling: [
    'Appearance follows the active daisyUI theme. Use application utilities for spacing, layout and responsive sizing; keep disabled, hidden and inert safeguards. Match the library prefix provider to the CSS prefix configuration.',
    'Apply utilities to the native input or its supported wrapper. Omit size when using responsive daisyUI size classes. The bordered/ghost variants preserve native input appearance.',
  ],
  accessibility: [
    'Provide a visible label or accessible name and associate supporting text with the control. Keep error messages available to assistive technology; do not communicate invalid state using color alone. Preserve native keyboard operation and a visible focus indicator.',
  ],
  apiNotes: [
    {
      name: 'focus(options?)',
      description: 'Focuses the field while preserving native input interaction.',
    },
    {
      name: 'Form state',
      description:
        'Native directives use Angular’s built-in accessors by default. Import DsyInputMaskValue to opt into raw or typed mask values. Bind one forms API per field.',
    },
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
      path: 'input-example.ts',
      language: 'typescript',
      content:
        "import { Component, signal } from '@angular/core';\nimport { form, FormField } from '@angular/forms/signals';\nimport { DsyInput } from '@ngx-daisy/cdk/input';\n\n@Component({\n  selector: 'app-input-example',\n  imports: [DsyInput, FormField],\n  template: `\n    <label>Email <input dsyInput type=\"email\" [formField]=\"fields.value\" /></label>\n  `,\n})\nexport class InputUsageExample {\n  readonly model = signal({ value: '' });\n  readonly fields = form(this.model);\n}\n",
    },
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
