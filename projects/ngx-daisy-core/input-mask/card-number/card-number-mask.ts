import type {
  DsyInputMaskFormatter,
  DsyInputMaskPosition,
  DsyInputMaskResult,
} from '@ngx-daisy/core/input-mask';

// The networks that need different spacing have distinct leading digits.
const americanExpress = /^3[47]/;
const dinersClub = /^(?:30[0-5]|3095|3[689])/;
const fourDigitGaps = [4, 8, 12, 16];
const sixDigitMiddleGaps = [4, 10];
const separators = /[\s\u002d\u2010-\u2015\uff0d]/u;
const localizedDigits = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹０１２３４５６７８９';

function toAsciiDigit(character: string): string | undefined {
  if (/^[0-9]$/.test(character)) return character;
  const index = localizedDigits.indexOf(character);
  return index < 0 ? undefined : String(index % 10);
}

function preserveDraft(value: string): DsyInputMaskResult {
  const positions: DsyInputMaskPosition[] = [];
  let offset = 0;
  for (const character of value) {
    const length = character.length;
    positions.push({
      source: offset,
      display: offset,
      ...(length > 1 && { sourceLength: length, displayLength: length }),
    });
    offset += length;
  }
  return { text: value, positions };
}

/** Format a card number draft using its prefix and length. The app owns validation. */
export function cardNumberMask(): DsyInputMaskFormatter {
  return {
    format(value) {
      let digits = '';
      const offsets: number[] = [];
      for (let source = 0; source < value.length; source++) {
        const character = value[source];
        if (separators.test(character)) continue;
        const digit = toAsciiDigit(character);
        if (digit === undefined || digits.length === 19) return preserveDraft(value);
        offsets.push(source);
        digits += digit;
      }

      const isAmex = americanExpress.test(digits);
      if (isAmex && digits.length > 15) return preserveDraft(value);
      const isShortDinersClub = digits.length <= 14 && dinersClub.test(digits);
      const gaps = isAmex || isShortDinersClub ? sixDigitMiddleGaps : fourDigitGaps;

      let text = '';
      const positions: DsyInputMaskPosition[] = [];
      for (const [index, source] of offsets.entries()) {
        if (gaps.includes(index)) text += ' ';
        positions.push({ source, display: text.length });
        text += digits[index];
      }
      return { text, positions };
    },
  };
}
