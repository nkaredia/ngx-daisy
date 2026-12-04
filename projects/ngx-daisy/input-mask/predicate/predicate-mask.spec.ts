import type { DsyInputMaskEdit } from '@ngx-daisy/cdk/input-mask';
import { predicateMask } from '@ngx-daisy/cdk/input-mask/predicate';

describe('predicate input masks', () => {
  it('requires a complete regex match and allows the partial values described by its rule', () => {
    const mask = predicateMask(/[0-9]{0,3}/);

    for (const value of ['', '1', '12', '123']) {
      expect(mask.acceptsEdit?.(value)).toBe(true);
      expect(mask.format(value).text).toBe(value);
    }
    for (const value of ['a123', '123a', '1234', '123\n']) {
      expect(mask.acceptsEdit?.(value)).toBe(false);
      expect(mask.format(value)).toEqual({ text: '', positions: [] });
    }
  });

  it('matches full alternatives repeatedly without changing the original regular expression', () => {
    const rule = /^a|ab$/gmy;
    rule.lastIndex = 1;
    const mask = predicateMask(rule);

    expect(mask.acceptsEdit?.('ab')).toBe(true);
    expect(mask.acceptsEdit?.('a')).toBe(true);
    expect(mask.acceptsEdit?.('x\nab')).toBe(false);
    expect(mask.acceptsEdit?.('ab\nx')).toBe(false);
    expect(mask.acceptsEdit?.('ab')).toBe(true);
    expect(rule.lastIndex).toBe(1);
  });

  it('leaves accepted Unicode text intact with UTF-16 caret offsets', () => {
    const mask = predicateMask(/\p{L}*/u);
    expect(mask.format('A𝔘b')).toEqual({
      text: 'A𝔘b',
      positions: [
        { source: 0, display: 0 },
        { source: 1, display: 1, sourceLength: 2, displayLength: 2 },
        { source: 3, display: 3 },
      ],
    });
  });

  it('lets a function use edit context and decline empty drafts', () => {
    const edit: DsyInputMaskEdit = {
      inputType: 'insertFromPaste',
      previousValue: '',
      selectionStart: 0,
      selectionEnd: 0,
    };
    const mask = predicateMask((value, context) => value.length > 0 && context !== edit);

    expect(mask.acceptsEdit?.('')).toBe(false);
    expect(mask.acceptsEdit?.('abc', edit)).toBe(false);
    expect(mask.format('abc', edit).text).toBe('');
    expect(mask.format('abc').text).toBe('abc');
  });
});
