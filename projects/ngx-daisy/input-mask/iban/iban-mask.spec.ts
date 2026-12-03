import { formatDsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { ibanMask } from '@ngx-daisy/cdk/input-mask/iban';

describe('country-aware IBAN mask', () => {
  const mask = ibanMask();

  it.each([
    ['no9386011117947', 'NO93 8601 1117 947'],
    ['de89370400440532013000', 'DE89 3704 0044 0532 0130 00'],
    ['gb29nwbk60161331926819', 'GB29 NWBK 6016 1331 9268 19'],
    ['fr1420041010050500013m02606', 'FR14 2004 1010 0505 0001 3M02 606'],
    ['br6699999a03000010009795493c1', 'BR66 9999 9A03 0000 1000 9795 493C 1'],
  ])('formats %s and keeps each draft stable', (input, output) => {
    expect(formatDsyInputMask(input, mask)).toBe(output);
    expect(formatDsyInputMask(output, mask)).toBe(output);
    for (let end = 0; end < input.length; end++) {
      const draft = formatDsyInputMask(input.slice(0, end), mask);
      expect(draft.replaceAll(' ', '')).toBe(input.slice(0, end).toUpperCase());
      expect(formatDsyInputMask(draft, mask)).toBe(draft);
    }
  });

  it('uses the entered country to limit the length and determine account character types', () => {
    expect(formatDsyInputMask('no93860111179470', mask)).toBe('no93860111179470');
    expect(formatDsyInputMask('de93860111179470', mask)).toBe('DE93 8601 1117 9470');
    expect(formatDsyInputMask('gb29nwbk', mask)).toBe('GB29 NWBK');
    expect(formatDsyInputMask('de29nwbk', mask)).toBe('de29nwbk');
  });

  it('maps source offsets across inserted spaces and recognizes pasted formatting', () => {
    expect(mask.format(' ｇb29–nW\u00a0bk')).toEqual({
      text: 'GB29 NWBK',
      positions: [
        { source: 1, display: 0 },
        { source: 2, display: 1 },
        { source: 3, display: 2 },
        { source: 4, display: 3 },
        { source: 6, display: 5 },
        { source: 7, display: 6 },
        { source: 9, display: 7 },
        { source: 10, display: 8 },
      ],
    });
    expect(mask.format('GB29 NWBK').positions.map(({ display }) => display)).toEqual([
      0, 1, 2, 3, 5, 6, 7, 8,
    ]);
  });

  it('preserves unknown prefixes and malformed input for form validation', () => {
    for (const value of ['zz29 nw', '9b29', 'gba9', 'GB29 1234', 'DE89 37?4']) {
      expect(formatDsyInputMask(value, mask)).toBe(value);
    }
    expect(mask.format('g💡b')).toEqual({
      text: 'g💡b',
      positions: [
        { source: 0, display: 0 },
        { source: 1, display: 1, sourceLength: 2, displayLength: 2 },
        { source: 3, display: 3 },
      ],
    });
  });
});
