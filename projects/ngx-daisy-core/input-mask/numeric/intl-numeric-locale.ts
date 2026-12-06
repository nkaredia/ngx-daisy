import {
  ɵcreateNumericInputMaskFromLocale,
  type DsyNumericInputMaskFormatter,
  type DsyNumericMaskLocale,
  type DsyNumericMaskOptions,
} from './numeric-mask';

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

function buildIntlNumericLocale(
  options: DsyNumericMaskOptions,
  presentation: Intl.NumberFormatOptions,
  shift = 0,
): DsyNumericMaskLocale {
  const { locale, useGrouping, maximumFractionDigits } = options;
  const format = new Intl.NumberFormat(locale, {
    ...presentation,
    useGrouping,
    minimumFractionDigits: 0,
    maximumFractionDigits: maximumFractionDigits ?? presentation.maximumFractionDigits,
  });
  const precision = format.resolvedOptions().maximumFractionDigits ?? 0;
  const digitFormat = new Intl.NumberFormat(locale, { useGrouping: false });
  const glyphs = Array.from({ length: 10 }, (_, digit) => digitFormat.format(digit));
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

  return {
    precision,
    glyphs,
    radix,
    group,
    minus,
    signs,
    affixes,
    integerParts: (width, negative) => format.formatToParts(integerSample(width, shift, negative)),
    formatNumber: (value) => format.format(value / 10 ** shift),
  };
}

export function ɵcreateNumericInputMask(
  options: DsyNumericMaskOptions,
  presentation: Intl.NumberFormatOptions,
  shift = 0,
): DsyNumericInputMaskFormatter {
  return ɵcreateNumericInputMaskFromLocale(
    options,
    buildIntlNumericLocale(options, presentation, shift),
  );
}
