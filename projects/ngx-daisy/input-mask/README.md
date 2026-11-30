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

The directive and each formatter have separate package entry points. The consumer build checks which mask modules contribute bytes when an app imports one formatter and the `DsyInput` styling directive. To use both string presets and formatter objects in one component, import the [compatibility directive](../input/README.md#input-masking) from `@ngx-daisy/cdk/input-mask/presets` or `@ngx-daisy/cdk/input`.
