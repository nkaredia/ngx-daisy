import type { DsyInputMaskEdit, DsyInputMaskFormatter } from '@ngx-daisy/cdk/input-mask';
import { dynamicMask } from '@ngx-daisy/cdk/input-mask/dynamic';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';

describe('dynamic input masks', () => {
  it('selects among existing formatters while retaining their caret maps', () => {
    const letters = patternMask({ pattern: 'AA-AA' });
    const digits = patternMask({ pattern: '##/##' });
    const mask = dynamicMask((value) => (/^[0-9]/.test(value) ? digits : letters));

    expect(mask.format('abcd')).toEqual(letters.format('abcd'));
    expect(mask.format('1234')).toEqual(digits.format('1234'));
    expect(mask.format('1234').text).toBe('12/34');
    expect(mask.acceptsEdit?.('12')).toBe(true);
  });

  it('forwards the same proposed value and edit to the selection and the selected mask', () => {
    const edit: DsyInputMaskEdit = {
      inputType: 'insertFromPaste',
      previousValue: 'A',
      selectionStart: 0,
      selectionEnd: 1,
    };
    const selected: DsyInputMaskFormatter = {
      acceptsEdit: (value, context) => {
        expect(value).toBe('B');
        expect(context).toBe(edit);
        return false;
      },
      format: (value, context) => {
        expect(value).toBe('B');
        expect(context).toBe(edit);
        return { text: '', positions: [] };
      },
    };
    const fallback = patternMask({ pattern: 'AA' });
    const mask = dynamicMask((value, context) => {
      expect(value).toBe('B');
      return context === edit ? selected : fallback;
    });

    expect(mask.acceptsEdit?.('B', edit)).toBe(false);
    expect(mask.format('B', edit).text).toBe('');
    expect(mask.format('B').text).toBe('B');
  });
});
