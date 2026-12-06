import type { DsyInputMaskFormatter } from '@ngx-daisy/core/input-mask';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';

export interface DsyMacAddressMaskOptions {
  readonly separator?: ':' | '-' | '.';
}

/** Format a 48-bit MAC address, with a colon separator by default. */
export function macAddressMask({
  separator = ':',
}: DsyMacAddressMaskOptions = {}): DsyInputMaskFormatter {
  const pattern = separator === '.' ? 'HHHH.HHHH.HHHH' : Array(6).fill('HH').join(separator);
  return patternMask({ pattern, tokens: { H: /[0-9a-f]/i } });
}
