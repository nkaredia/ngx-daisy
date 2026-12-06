import {
  ɵcreateNumericInputMask as createIntlMask,
  ɵcreateNumericInputMaskFromLocale,
  type DsyNumericInputMaskFormatter,
  type DsyNumericMaskOptions,
} from '@ngx-daisy/core/input-mask/numeric';
import { createFoundationNumericLocale } from './foundation-numeric-locale';

export function ɵcreateNumericInputMask(
  options: DsyNumericMaskOptions,
  presentation: Intl.NumberFormatOptions,
  shift = 0,
): DsyNumericInputMaskFormatter {
  if (
    typeof Intl !== 'undefined' &&
    typeof Intl.NumberFormat?.prototype.formatToParts === 'function'
  ) {
    return createIntlMask(options, presentation, shift);
  }
  return ɵcreateNumericInputMaskFromLocale(
    options,
    createFoundationNumericLocale(options, presentation, shift),
  );
}
