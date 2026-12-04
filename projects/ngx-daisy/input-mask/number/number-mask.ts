import {
  ɵcreateNumericInputMask,
  type DsyNumericInputMaskFormatter,
  type DsyNumericMaskOptions,
} from '@ngx-daisy/cdk/input-mask/numeric';

/** Edit locale-aware decimal text with up to three fractional digits by default. */
export function numberMask(options: DsyNumericMaskOptions = {}): DsyNumericInputMaskFormatter {
  return ɵcreateNumericInputMask(options, { style: 'decimal' });
}
