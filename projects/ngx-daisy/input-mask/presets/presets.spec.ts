import { presetMask, type DsyInputMaskPreset } from '@ngx-daisy/core/input-mask/presets';
import { formatDsyInputMask } from '@ngx-daisy/cdk/input-mask/presets';

const examples: Record<DsyInputMaskPreset, [input: string, expected: string]> = {
  'phone-us': ['2025550123', '(202) 555-0123'],
  'phone-uk': ['02079460123', '020 7946 0123'],
  'phone-international': ['+12025550123', '+12025550123'],
  'date-iso': ['20261207', '2026-12-07'],
  'date-us': ['12072026', '12/07/2026'],
  'date-eu': ['07122026', '07/12/2026'],
  'time-24h': ['1425', '14:25'],
  'time-seconds': ['142530', '14:25:30'],
  'zip-us': ['941051234', '94105-1234'],
  'postal-ca': ['k1a0b1', 'K1A 0B1'],
  'ssn-us': ['000000000', '000-00-0000'],
  'card-number': ['4111111111111111', '4111 1111 1111 1111'],
  'card-expiry': ['0928', '09/28'],
  'card-cvc': ['123', '123'],
  iban: ['GB82WEST12345698765432', 'GB82 WEST 1234 5698 7654 32'],
};

for (const name of Object.keys(examples) as DsyInputMaskPreset[]) {
  it(`formats ${name} consistently through the native factory and the legacy web entry`, () => {
    const [input, expected] = examples[name];
    expect(presetMask(name).format(input).text).toBe(expected);
    expect(formatDsyInputMask(input, name)).toBe(expected);
  });
}
