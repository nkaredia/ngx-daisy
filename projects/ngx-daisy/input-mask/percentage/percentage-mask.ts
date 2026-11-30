import type { DsyInputMaskFormatter } from '@ngx-daisy/cdk/input-mask';
import {
  ɵcreateNumericInputMask,
  type DsyNumericMaskOptions,
} from '@ngx-daisy/cdk/input-mask/numeric';

/** Format percentage points, so entering 12.5 displays 12.5% in en-US. */
export function percentageMask(options: DsyNumericMaskOptions = {}): DsyInputMaskFormatter {
  return ɵcreateNumericInputMask(options, { style: 'percent', maximumFractionDigits: 2 }, 2);
}
