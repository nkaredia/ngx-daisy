import {
  ɵcreateNumericInputMask,
  type DsyNumericInputMaskFormatter,
  type DsyNumericMaskOptions,
} from '@ngx-daisy/native/input-mask/numeric';

export interface DsyCurrencyMaskOptions extends DsyNumericMaskOptions {
  readonly currency: string;
  readonly currencyDisplay?: 'symbol' | 'narrowSymbol' | 'code';
  readonly currencySign?: Intl.NumberFormatOptions['currencySign'];
}

/** Format currency in its own units, using the currency's fractional precision by default. */
export function currencyMask(options: DsyCurrencyMaskOptions): DsyNumericInputMaskFormatter {
  return ɵcreateNumericInputMask(options, {
    style: 'currency',
    currency: options.currency,
    currencyDisplay: options.currencyDisplay,
    currencySign: options.currencySign,
  });
}
