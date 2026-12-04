# Text Inputs

See the [Data Input integration and API guide](../../../docs/data-inputs.md) for Angular forms, composition, accessibility and customization.

## Input masking

Import `DsyInputMask` from `@ngx-daisy/cdk/input`. It works on its own or alongside `DsyInput` and keeps the browser's native input and Angular Forms bindings.

```html
<dsy-form-field label="Phone number">
  <input
    dsyInput
    dsyInputMask="phone-us"
    type="tel"
    autocomplete="tel-national"
    [formField]="fields.phone"
  />
  <dsy-hint>Use a 10-digit number, such as (202) 555-0146.</dsy-hint>
</dsy-form-field>
```

The form receives the displayed string, such as `(202) 555-0146`. The mask runs on user edits, including typing and paste. Use `formatDsyInputMask(value, mask)` when loading or resetting a value that needs formatting. The same mask works with `[formField]`, `[formControl]`, `ngModel`, or plain native editing. The directive supports textareas and inputs of type `text`, `tel`, `search`, `url`, and `password`.

| Format        | Presets                                                                                                                             |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Phone         | `phone-us` (accepts a leading `+1`), `phone-uk` (common domestic grouping), `phone-international` (leading `+` and up to 15 digits) |
| Date          | `date-iso` (`YYYY-MM-DD`), `date-us` (`MM/DD/YYYY`), `date-eu` (`DD/MM/YYYY`)                                                       |
| Time          | `time-24h` (`HH:MM`), `time-seconds` (`HH:MM:SS`)                                                                                   |
| Postal        | `zip-us` (ZIP and ZIP+4), `postal-ca`                                                                                               |
| Identifiers   | `ssn-us`, `iban`                                                                                                                    |
| Payment cards | `card-number` (common grouping and Amex), `card-expiry` (`MM/YY`), `card-cvc` (up to 4 digits)                                      |

Custom masks use `[dsyInputMask]="{ pattern: 'AA-####' }"`. `#` accepts an ASCII digit, `A` accepts an ASCII letter, and `*` accepts either. Other characters are literals. Escape a token with `\` to insert it literally. The mask recognizes separators in pasted text. Canadian postal codes and IBANs are uppercased automatically.

Masks shape the value while leaving completeness, calendar validity, country rules, and checksums to the application’s form validators. Use `DsyDatepicker` for validated ISO date entry with a calendar. Use the native email control for email, and a locale-aware parser for currency or decimal values.

Browser undo may skip edits that inserted or removed mask separators.

The directive also accepts [opt-in formatters](../input-mask/README.md), including locale-aware numbers, phone numbers, postal codes, IBANs, card numbers, dynamic masks, and predicates. Use the `@ngx-daisy/cdk/input-mask` directive when a component only uses formatter objects and needs the smallest mask bundle.

To store raw text or typed numbers and dates in Angular Forms, use the optional [mask value adapter](../input-mask/README.md#raw-and-typed-angular-form-values) from `@ngx-daisy/cdk/input-mask/forms`. The native formatted string is the default model value.

## daisyUI alignment

`DsyInputWrapper` is exported for native input compositions: `<label dsyInputWrapper color="primary"><span>Search</span><input dsyInput [formControl]="search" /><kbd>⌘ K</kbd></label>`. The wrapper owns size/color/ghost/error appearance; nested DsyInput keeps native Angular value/disabled/ARIA behavior and does not add a second input surface. Wrapper colors/sizes/variant use the same API as DsyInput.
