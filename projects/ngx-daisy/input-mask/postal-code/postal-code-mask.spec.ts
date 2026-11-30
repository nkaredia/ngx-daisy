import { formatDsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { postalCodeMask } from '@ngx-daisy/cdk/input-mask/postal-code';
import { ukPostcodeMask } from '@ngx-daisy/cdk/input-mask/uk-postcode';

describe('country-aware postal code masks', () => {
  it.each([
    ['AT', '１０１０', '1010'],
    ['AU', '０８００', '0800'],
    ['BE', '１０００', '1000'],
    ['BR', '01310930', '01310-930'],
    ['CA', 'k1a-0b1', 'K1A 0B1'],
    ['CH', '８００１', '8001'],
    ['CN', '１０００００', '100000'],
    ['CZ', '11000', '110 00'],
    ['DE', ' ０１０６７ ', '01067'],
    ['DK', '２１００', '2100'],
    ['ES', '０８００１', '08001'],
    ['FI', '００１００', '00100'],
    ['FR', '７５００１', '75001'],
    ['GB', 'sw1a1aa', 'SW1A 1AA'],
    ['GR', '10558', '105 58'],
    ['IE', 'd6wf4e2', 'D6W F4E2'],
    ['IN', '１１０００１', '110001'],
    ['IT', '００１１８', '00118'],
    ['JP', '１００－０００１', '100-0001'],
    ['KR', '０４５２４', '04524'],
    ['MX', '０６０００', '06000'],
    ['NL', '１０１２ｊｓ', '1012 JS'],
    ['NO', '０１５０', '0150'],
    ['NZ', '０１１０', '0110'],
    ['PL', '00512', '00-512'],
    ['PT', '1000001', '1000-001'],
    ['SE', '11122', '111 22'],
    ['SG', '０１８９５６', '018956'],
    ['SK', '81101', '811 01'],
    ['US', '021081234', '02108-1234'],
    ['ZA', '０００１', '0001'],
  ])('formats the %s profile and preserves already formatted text', (country, value, expected) => {
    const mask = postalCodeMask({ country });
    expect(formatDsyInputMask(value, mask)).toBe(expected);
    expect(formatDsyInputMask(expected, mask)).toBe(expected);
  });

  it('accepts the five-digit ZIP and progressively inserts the ZIP+4 separator', () => {
    const mask = postalCodeMask({ country: ' us ' });
    expect(formatDsyInputMask('', mask)).toBe('');
    expect(formatDsyInputMask('02108', mask)).toBe('02108');
    expect(formatDsyInputMask('021081', mask)).toBe('02108-1');
    expect(formatDsyInputMask('02108\u00a0\u20111234', mask)).toBe('02108-1234');
    expect(formatDsyInputMask('02108-12345', mask)).toBe('02108-12345');
  });

  it('maps editable characters across an inserted separator and pasted whitespace', () => {
    const mask = postalCodeMask({ country: 'CA' });
    expect(mask.format(' k1a\u00a00b1 ')).toEqual({
      text: 'K1A 0B1',
      positions: [
        { source: 1, display: 0 },
        { source: 2, display: 1 },
        { source: 3, display: 2 },
        { source: 5, display: 4 },
        { source: 6, display: 5 },
        { source: 7, display: 6 },
      ],
    });
    expect(mask.format('K1A 0B1').positions.map(({ display }) => display)).toEqual([
      0, 1, 2, 4, 5, 6,
    ]);
  });

  it('keeps unsupported countries and malformed values editable without discarding characters', () => {
    const mask = postalCodeMask({ country: 'CA' });
    expect(formatDsyInputMask('K10B1', mask)).toBe('K10B1');
    expect(formatDsyInputMask(' K1A ?B1 ', mask)).toBe(' K1A ?B1 ');
    expect(formatDsyInputMask('-02108', postalCodeMask({ country: 'US' }))).toBe('-02108');
    expect(formatDsyInputMask('12 345', postalCodeMask({ country: 'FR' }))).toBe('12 345');
    expect(postalCodeMask({ country: 'ZZ' }).format('K💡1')).toEqual({
      text: 'K💡1',
      positions: [
        { source: 0, display: 0 },
        { source: 1, display: 1, sourceLength: 2, displayLength: 2 },
        { source: 3, display: 3 },
      ],
    });
  });

  it('uses the same variable-length UK formatter and caret mapping', () => {
    const mask = postalCodeMask({ country: ' gb ' });
    const uk = ukPostcodeMask();
    for (const value of ['sw1a1aa', 'm11ae', 'w1a1hq', 'gir0aa', 'sw1 ', 'sw1 1']) {
      expect(mask.format(value)).toEqual(uk.format(value));
    }
  });
});
