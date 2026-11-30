import type { DsyInputMaskFormatter } from '@ngx-daisy/cdk/input-mask';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';

/** Format hexadecimal UUID text in 8-4-4-4-12 groups. */
export function uuidMask(): DsyInputMaskFormatter {
  return patternMask({
    pattern: 'HHHHHHHH-HHHH-HHHH-HHHH-HHHHHHHHHHHH',
    tokens: { H: /[0-9a-f]/i },
  });
}
