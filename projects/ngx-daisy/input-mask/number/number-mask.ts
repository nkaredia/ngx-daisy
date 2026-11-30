import type { DsyInputMaskFormatter } from '@ngx-daisy/cdk/input-mask';
import {
  ɵcreateNumericInputMask,
  type DsyNumericMaskOptions,
} from '@ngx-daisy/cdk/input-mask/numeric';

/** Edit locale-aware decimal text with up to three fractional digits by default. */
export function numberMask(options: DsyNumericMaskOptions = {}): DsyInputMaskFormatter {
  return ɵcreateNumericInputMask(options, { style: 'decimal' });
}
