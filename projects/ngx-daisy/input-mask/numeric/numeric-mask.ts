import type {
  DsyInputMaskFormatter,
  DsyInputMaskResult,
  DsyInputMaskValueCodec,
} from '@ngx-daisy/cdk/input-mask';

export interface DsyNumericMaskOptions {
  readonly locale?: string;
  readonly useGrouping?: boolean;
  readonly allowNegative?: boolean;
  readonly maximumFractionDigits?: number;
}

export interface DsyNumericInputMaskFormatter extends DsyInputMaskFormatter<number | null> {
  readonly rawValue: DsyInputMaskValueCodec<string>;
  readonly typedValue: DsyInputMaskValueCodec<number | null>;
}

interface SourceCharacter {
  readonly index: number;
  readonly length: number;
}

interface SourceDigit extends SourceCharacter {
  readonly digit: number;
}

interface NumericDraft {
  readonly integer: SourceDigit[];
  readonly fraction: SourceDigit[];
  sign?: SourceCharacter;
  radix?: SourceCharacter;
}

function firstPart(
  parts: Intl.NumberFormatPart[],
  type: Intl.NumberFormatPartTypes,
): string | undefined {
  return parts.find((part) => part.type === type)?.value;
}

/** Sample an exact display width without discarding leading zeros or rounding user-entered digits. */
function integerSample(width: number, shift: number, negative: boolean): bigint | number {
  const direction = negative ? -1 : 1;
  if (width <= shift) return (direction * Number('1'.repeat(width))) / 10 ** shift;
  return BigInt(direction) * BigInt('1'.repeat(width - shift));
}

export function ɵcreateNumericInputMask(
  options: DsyNumericMaskOptions,
  presentation: Intl.NumberFormatOptions,
  shift = 0,
): DsyNumericInputMaskFormatter {
  const { locale, useGrouping, allowNegative = true, maximumFractionDigits } = options;
  const format = new Intl.NumberFormat(locale, {
    ...presentation,
    useGrouping,
    minimumFractionDigits: 0,
    maximumFractionDigits: maximumFractionDigits ?? presentation.maximumFractionDigits,
  });
  const precision = format.resolvedOptions().maximumFractionDigits ?? 0;
  const digitFormat = new Intl.NumberFormat(locale, { useGrouping: false });
  const glyphs = Array.from({ length: 10 }, (_, digit) => digitFormat.format(digit));
  const digits = new Map<string, number>();
  glyphs.forEach((glyph, digit) => {
    digits.set(glyph, digit);
    digits.set(String(digit), digit);
  });

  // Read the locale's separators even when grouping or fractional input is disabled.
  const symbols = new Intl.NumberFormat(locale, {
    ...presentation,
    useGrouping: true,
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).formatToParts(-1234567.5 / 10 ** shift);
  const radix = firstPart(symbols, 'decimal') ?? '.';
  const group = firstPart(symbols, 'group');
  const minus = firstPart(digitFormat.formatToParts(-1), 'minusSign') ?? '-';
  const signs = new Set(['-', '\u2212', minus, firstPart(symbols, 'minusSign')]);
  if (symbols.some((part) => part.type === 'literal' && part.value.includes('('))) signs.add('(');
  const affixes = symbols
    .filter((part) => part.type === 'currency' || part.type === 'percentSign')
    .map((part) => part.value);

  function parse(value: string): NumericDraft {
    const draft: NumericDraft = { integer: [], fraction: [] };
    for (let index = 0; index < value.length;) {
      // An affix can contain an alternate decimal mark, as in the Arabic AED symbol.
      const affix = affixes.find((token) => value.startsWith(token, index));
      if (affix) {
        index += affix.length;
        continue;
      }
      const char = String.fromCodePoint(value.codePointAt(index)!);
      const source = { index, length: char.length };
      index += char.length;
      const digit = digits.get(char);
      if (digit !== undefined) {
        const target = draft.radix ? draft.fraction : draft.integer;
        if (!draft.radix || target.length < precision) target.push({ ...source, digit });
      } else if (char === radix || (char === '.' && group !== '.')) {
        draft.radix ??= source;
      } else if (allowNegative && !draft.integer.length && !draft.radix && signs.has(char)) {
        draft.sign ??= source;
      }
    }
    return draft;
  }

  function parseRawValue(display: string): string {
    const draft = parse(display);
    const integer = draft.integer.map(({ digit }) => digit).join('');
    const fraction = draft.fraction.map(({ digit }) => digit).join('');
    const sign = draft.sign ? '-' : '';
    return draft.radix && precision ? `${sign}${integer}.${fraction}` : sign + integer;
  }

  return {
    rawValue: {
      parse: parseRawValue,
      format: (value) => value.replace('.', () => radix),
    },
    typedValue: {
      parse(display) {
        const raw = parseRawValue(display);
        const value = raw ? Number(raw) : NaN;
        return Number.isFinite(value) ? value : null;
      },
      format(value) {
        if (typeof value !== 'number' || !Number.isFinite(value) || (!allowNegative && value < 0)) {
          return '';
        }
        return format.format(value / 10 ** shift);
      },
    },
    format(value: string): DsyInputMaskResult {
      const draft = parse(value);
      const positions: DsyInputMaskResult['positions'][number][] = [];
      let text = '';

      const append = (
        output: string,
        source?: SourceCharacter,
        offset = 0,
        length = output.length,
      ) => {
        if (source) {
          positions.push({
            source: source.index,
            display: text.length + offset,
            ...(source.length > 1 && { sourceLength: source.length }),
            ...(length > 1 && { displayLength: length }),
          });
        }
        text += output;
      };

      if (!draft.integer.length && !draft.fraction.length) {
        if (draft.sign) append(minus, draft.sign);
        if (draft.radix && precision) append(radix, draft.radix);
        return { text, positions };
      }

      const width = Math.max(1, draft.integer.length);
      const parts = format.formatToParts(integerSample(width, shift, !!draft.sign));
      let index = 0;
      let caretEnd: number | undefined;
      for (const part of parts) {
        if (part.type === 'group') {
          append(part.value);
        } else if (part.type === 'integer') {
          for (const _ of part.value) {
            const digit = draft.integer[index++];
            append(glyphs[digit?.digit ?? 0], digit);
          }
          if (index < width) continue;
          if (draft.radix && precision) append(radix, draft.radix);
          for (const digit of draft.fraction) append(glyphs[digit.digit], digit);
          caretEnd = text.length;
        } else {
          // The opening accounting parenthesis acts as the editable sign.
          const signOffset = part.type === 'minusSign' ? 0 : part.value.indexOf('(');
          if (draft.sign && signOffset !== -1) {
            append(
              part.value,
              draft.sign,
              signOffset,
              part.type === 'minusSign' ? part.value.length : 1,
            );
          } else {
            append(part.value);
          }
        }
      }
      return { text, positions, caretEnd };
    },
  };
}
