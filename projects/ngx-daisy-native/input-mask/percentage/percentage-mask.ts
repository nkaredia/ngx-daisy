import {
  ɵcreateNumericInputMask,
  type DsyNumericInputMaskFormatter,
  type DsyNumericMaskOptions,
} from '@ngx-daisy/native/input-mask/numeric';

/** Format percentage points, so entering 12.5 displays 12.5% in en-US. */
export function percentageMask(options: DsyNumericMaskOptions = {}): DsyNumericInputMaskFormatter {
  return ɵcreateNumericInputMask(options, { style: 'percent', maximumFractionDigits: 2 }, 2);
}
