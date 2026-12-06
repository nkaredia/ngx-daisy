import type { DsyInputMaskFormatter } from '@ngx-daisy/core/input-mask';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';

/** Format CSS hex color drafts for the 3, 4, 6, and 8-digit forms. */
export function hexColorMask(): DsyInputMaskFormatter {
  return patternMask({ pattern: '\\#HHH[H[HH[HH]]]', tokens: { H: /[0-9a-f]/i } });
}
