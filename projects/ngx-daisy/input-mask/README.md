# Opt-in input masks

Import `DsyInputMask` from `@ngx-daisy/cdk/input-mask` and import the formatter that the field uses. For example, import `currencyMask` from `@ngx-daisy/cdk/input-mask/currency` and create a formatter in the consuming component.

```ts
protected readonly euro = currencyMask({ locale: 'de-DE', currency: 'EUR' });
```

```html
<dsy-form-field label="Amount in euros">
  <input dsyInput [dsyInputMask]="euro" inputmode="decimal" [formField]="fields.amount" />
  <dsy-hint>Use a comma for the decimal separator.</dsy-hint>
</dsy-form-field>
```

| Factory                    | Import                                 | Example                            |
| -------------------------- | -------------------------------------- | ---------------------------------- |
| `numberMask(options?)`     | `@ngx-daisy/cdk/input-mask/number`     | `1,23,456.78` for `en-IN`          |
| `currencyMask(options)`    | `@ngx-daisy/cdk/input-mask/currency`   | `1.234,50 €` for `de-DE` and `EUR` |
| `percentageMask(options?)` | `@ngx-daisy/cdk/input-mask/percentage` | `12.5%` for `en-US`                |

Set `locale` to choose the digits, separators, and placement of the currency or percent sign. The runtime default locale applies when `locale` is omitted. Set `useGrouping: false` to omit digit grouping, `allowNegative: false` for unsigned editing, or `maximumFractionDigits` to cap precision. Numbers default to up to three decimal places, currencies to their currency's default minor units, and percentages to up to two decimal places. The field preserves typed fractional digits without automatic zero padding. Percentage inputs use percentage points, so typing `12.5` produces `12.5%` in `en-US`.

For currency, pass the currency code. Set `currencyDisplay` to `symbol`, `narrowSymbol`, or `code`. Set `currencySign: 'accounting'` to use the locale's accounting notation for negative amounts.

Use the selected locale's decimal separator while typing or pasting. Forms receive the displayed string, including separators, symbols, and intermediate text such as a trailing decimal separator. Keep numeric range, completeness, and domain rules in the form. Use `formatDsyInputMask(value, formatter)` from this entry point when setting or resetting a formatted string programmatically.

The directive and each formatter have separate package entry points. You can apply the directive to an input or textarea. The consumer build checks which mask modules contribute bytes when an app imports one formatter and the `DsyInput` styling directive. To use both string presets and formatter objects in one component, import the [compatibility directive](../input/README.md#input-masking) from `@ngx-daisy/cdk/input-mask/presets` or `@ngx-daisy/cdk/input`.

## Raw and typed Angular form values

`DsyInputMask` alone sends the displayed string to Angular Forms. Import `DsyInputMaskValue` from `@ngx-daisy/cdk/input-mask/forms` and add `dsyInputMaskValue="raw"` or `dsyInputMaskValue="typed"` to opt into a different model value. The adapter works with Signal Forms, Reactive Forms, and `ngModel`. Angular form writes and resets pass through the same formatter used during editing.

```ts
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { DsyInputMaskValue } from '@ngx-daisy/cdk/input-mask/forms';
import { currencyMask } from '@ngx-daisy/cdk/input-mask/currency';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';

// Include DsyInputMask and DsyInputMaskValue in the standalone component's imports.
protected readonly reference = patternMask({ pattern: 'AA-####' });
protected readonly amount = currencyMask({ locale: 'de-DE', currency: 'EUR' });
```

```html
<dsy-form-field label="Reference">
  <input
    dsyInput
    [dsyInputMask]="reference"
    dsyInputMaskValue="raw"
    [formField]="fields.reference"
  />
</dsy-form-field>
<dsy-form-field label="Amount in euros">
  <input
    dsyInput
    inputmode="decimal"
    [dsyInputMask]="amount"
    dsyInputMaskValue="typed"
    [formField]="fields.amount"
  />
</dsy-form-field>
```

Bind the reference to a `string` and the amount to a `number | null`. Typing `AB-1234` stores `AB1234`. The amount `1.234,5 €` stores the number `1234.5`.

Raw mode uses the formatter's editable characters unless it defines a `rawValue` codec. Numeric raw values use ASCII digits and a decimal point even when the displayed digits and separators are localized. Typed mode uses the formatter's `typedValue` codec. Number and currency masks return `number | null`. Currency uses major units, and percentage masks return percentage points (`12.5%` is `12.5`). Programmatic numbers use the configured fractional precision.

Import `dateMask()` from `@ngx-daisy/cdk/input-mask/date` for `YYYY-MM-DD` editing. Typed mode reads a valid calendar day as a `Date` at UTC midnight and uses the UTC calendar day for model writes. Incomplete or invalid date drafts remain visible and produce `null`. Empty numeric fields also produce `null`.

To support a custom model type, add a `typedValue` codec to your formatter. A `DsyInputMaskValueCodec<T>` reads displayed text with `parse(display)` and returns draft text for a model write with `format(value)`. Forms still own validation and availability. Treat a return value such as `null` as part of your form model and validate it accordingly.

## Dynamic masks and custom rules

Import `dynamicMask` from `@ngx-daisy/cdk/input-mask/dynamic` to choose a formatter from the draft being edited. The selector receives the draft and optional edit context and should return the same formatter for equivalent input.

```ts
import { dynamicMask } from '@ngx-daisy/cdk/input-mask/dynamic';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';
import { predicateMask } from '@ngx-daisy/cdk/input-mask/predicate';

const numericCode = patternMask({ pattern: '###-###' });
const letterCode = patternMask({ pattern: 'AA-####' });
const shipmentCode = dynamicMask((draft) => (/^\d/.test(draft) ? numericCode : letterCode));
const relatedCodes = predicateMask(/[A-Z0-9\n-]{0,40}/);
```

Bind `shipmentCode` to an input and `relatedCodes` to a textarea. The pattern follows the draft's prefix. A predicate mask accepts a regular expression that matches the entire draft or a callback that accepts or rejects the draft. Include empty and incomplete values in the rule when they should be editable. Angular Forms continues to own validation and receives the displayed text by default.

`getDsyInputMaskEditableValue(value, formatter)` returns the characters the formatter marks as editable. With the shipment code it returns `AB1234` for `AB-1234`. Editable punctuation such as an IPv4 dot or localized decimal separator can remain in the result. Apps can use their own parsing rules for typed or canonical data. For custom editors, `applyDsyInputMaskEdit` applies a proposed value and UTF-16 selection without a DOM target. Pass prior value, selection and input type as edit context to restore the selection on rejection.

## Hexadecimal masks and custom patterns

| Factory                    | Import                                  | Example                                    |
| -------------------------- | --------------------------------------- | ------------------------------------------ |
| `uuidMask()`               | `@ngx-daisy/cdk/input-mask/uuid`        | `550e8400-e29b-41d4-a716-446655440000`     |
| `macAddressMask(options?)` | `@ngx-daisy/cdk/input-mask/mac-address` | `00:00:5e:00:53:01`                        |
| `hexColorMask()`           | `@ngx-daisy/cdk/input-mask/hex-color`   | `#369`, `#369f`, `#336699`, or `#336699ff` |

UUID uses the 8-4-4-4-12 layout. The 48-bit MAC formatter supports colon, hyphen, and dotted layouts through `separator`. The hex color formatter inserts `#` and accepts partial drafts up to eight digits. Validate completed CSS color lengths of 3, 4, 6, or 8 digits in the form. [UUID format](https://www.rfc-editor.org/rfc/rfc9562.html#section-4) · [48-bit MAC identifiers](https://www.rfc-editor.org/rfc/rfc9542.html#section-2.1) · [CSS hex colors](https://www.w3.org/TR/css-color-4/#hex-notation)

Import `patternMask` from `@ngx-daisy/cdk/input-mask/pattern` to define additional formats. Built-in tokens `#`, `A`, and `*` accept an ASCII digit, letter, or either. Define a custom token with a single character and a regular expression that matches one input character. Brackets mark an optional group, which can contain nested groups. Escape a token or bracket with a backslash to use it literally.

```ts
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';

const assetTag = patternMask({ pattern: 'HH[-####]', tokens: { H: /[0-9a-f]/i } });
```

Bind `[dsyInputMask]="assetTag"` to format `3f` or `3f1275` as `3f` or `3f-1275`. The form receives the displayed value and can validate completeness while the user edits.

## Variable-length masks

| Factory            | Import                                  | Example        |
| ------------------ | --------------------------------------- | -------------- |
| `ipv4Mask()`       | `@ngx-daisy/cdk/input-mask/ipv4`        | `192.168.1.10` |
| `ukPostcodeMask()` | `@ngx-daisy/cdk/input-mask/uk-postcode` | `SW1A 1AA`     |

Keep typing after three digits to start the next IPv4 octet. The mask inserts a dot before the next digit. Type a dot yourself after a shorter octet, as in `192.0.2.7`. You can paste up to 12 digits without dots (`192168100254` becomes `192.168.100.254`) or paste an address with dots already in place.

The mask allows at most four octets of three digits each, for a maximum of 15 characters including dots. It trims spaces around octets and normalizes full-width digits and dots to ASCII. Edits with letters, hyphens, excess digits, or extra dots are rejected as a whole. A dotted paste with an overlong octet is also rejected. `formatDsyInputMask(value, ipv4Mask())` returns an empty string for text outside the mask.

Incomplete IPv4 drafts are allowed while editing. Use form validation to require four octets from 0 to 255 and check for leading zeroes. [IPv4 dotted-decimal grammar](https://www.rfc-editor.org/rfc/rfc3986#section-3.2.2)

The UK postcode mask uppercases letters and separates the variable-length outward code from the three-character inward code. It accepts compact and spaced postcodes, including `GIR 0AA`, and normalizes common formatting punctuation. The form can check completeness and use an address lookup to verify an assigned postcode. [UK postcode structure](https://www.ons.gov.uk/methodology/geography/ukgeographies/postalgeography#postcode-structure) · [GOV.UK address guidance](https://design-system.service.gov.uk/patterns/addresses/#allow-different-postcode-formats)

## Country-aware phone numbers and postal codes

Import each formatter from its own entry point. The phone formatter uses bundled numbering plans for 245 geographic regions and nine non-geographic services. The postal formatter uses its own country profiles. Both work with the packages already installed for ngx-daisy. [Numbering data source](../THIRD_PARTY_NOTICES.md)

```ts
import { phoneMask } from '@ngx-daisy/cdk/input-mask/phone';
import { postalCodeMask } from '@ngx-daisy/cdk/input-mask/postal-code';

// In the component class
protected readonly phone = phoneMask({ country: 'GB' });
protected readonly postal = postalCodeMask({ country: 'GB' });
```

```html
<dsy-form-field label="Phone number">
  <input dsyInput type="tel" autocomplete="tel" [dsyInputMask]="phone" [formField]="fields.phone" />
</dsy-form-field>
<dsy-form-field label="Postcode">
  <input dsyInput autocomplete="postal-code" [dsyInputMask]="postal" [formField]="fields.postal" />
</dsy-form-field>
```

The example also imports `DsyInput`, `DsyInputMask`, `DsyFormField`, and Angular's `FormField` in the component. The phone formatter uses `country` for national digits such as `020 7946 0958`. A leading `+` uses the number's calling code, so `+1 202 555 0146` can be entered in the same field. Omit `country` when you only want international formatting for numbers starting with `+`.

Postal codes use a case-insensitive country code. For example, `US` accepts `02108` and `02108-1234`, `CA` formats `K1A 0B1`, and `GB` uses the variable-length UK postcode mask. The supported codes are `AT`, `AU`, `BE`, `BR`, `CA`, `CH`, `CN`, `CZ`, `DE`, `DK`, `ES`, `FI`, `FR`, `GB`, `GR`, `IE`, `IN`, `IT`, `JP`, `KR`, `MX`, `NL`, `NO`, `NZ`, `PL`, `PT`, `SE`, `SG`, `SK`, `US`, and `ZA`. An unsupported country keeps the input unchanged. [UPU postal formats](https://www.upu.int/UPU/media/upu/documents/PostCode/General-Addressing-Issues.pdf)

Both masks preserve the displayed string in the form model, including drafts. Keep phone-number validity, extension handling, postcode completeness, and address verification in the form or app. If the country can change, derive the formatter from that selection. To reformat a value already in the model, use `formatDsyInputMask`.

## IBAN and card numbers

Use `DsyInputMask` from `@ngx-daisy/cdk/input-mask` and import the formatter each field needs. Both formatters are dependency-free and have independent entry points.

```ts
import { ibanMask } from '@ngx-daisy/cdk/input-mask/iban';
import { cardNumberMask } from '@ngx-daisy/cdk/input-mask/card-number';

// In the component class
protected readonly iban = ibanMask();
protected readonly card = cardNumberMask();
```

```html
<dsy-form-field label="IBAN">
  <input
    dsyInput
    autocapitalize="characters"
    spellcheck="false"
    [dsyInputMask]="iban"
    [formField]="fields.iban"
  />
</dsy-form-field>
<dsy-form-field label="Card number">
  <input
    dsyInput
    inputmode="numeric"
    autocomplete="cc-number"
    [dsyInputMask]="card"
    [formField]="fields.card"
  />
</dsy-form-field>
```

`ibanMask()` reads the two-letter country prefix and uses that country's registered length and character pattern. It uppercases letters and inserts spaces every four characters, as in `GB29 NWBK 6016 1331 9268 19`. The included profiles cover all 89 prefixes in release 103 (September 2026). [SWIFT IBAN registry](https://www.swift.com/swift-resource/9606/download)

`cardNumberMask()` uses 4-6-5 spacing for American Express and 4-6-4 for 14-digit Diners Club numbers. Other numbers use groups of four, with up to 19 digits. For example, a Braintree American Express test number formats as `3782 822463 10005`. [Visa card input guidance](https://design.visa.com/patterns/card-input/#recognizing-the-network) · [Braintree test cards](https://developer.paypal.com/braintree/docs/reference/general/testing/node#credit-card-numbers)

Forms receive the displayed string, including spaces and incomplete drafts. Both formatters preserve malformed and overlong input for correction, including unrecognized IBAN prefixes. Use form validators for completeness and checksums. Payment handling and verification belong to the consuming app and its payment provider.
