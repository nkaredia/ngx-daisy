import type {
  DsyNumericMaskLocale,
  DsyNumericMaskOptions,
} from '@ngx-daisy/core/input-mask/numeric';

interface FoundationNumberFormatter {
  locale: unknown;
  numberStyle: number;
  roundingMode: number;
  usesGroupingSeparator: boolean;
  minimumFractionDigits: number;
  maximumFractionDigits: number;
  groupingSize: number;
  secondaryGroupingSize: number;
  decimalSeparator?: string;
  groupingSeparator?: string;
  currencyDecimalSeparator?: string;
  currencyGroupingSeparator?: string;
  currencyCode?: string;
  currencySymbol?: string;
  percentSymbol?: string;
  minusSign?: string;
  stringFromNumber(value: number): string | null;
}

declare const NSNumberFormatter: { new (): FoundationNumberFormatter };
declare const NSLocale: {
  currentLocale: unknown;
  componentsFromLocaleIdentifier(locale: string): unknown;
  localeIdentifierFromComponents(components: unknown): string;
  localeWithLocaleIdentifier(locale: string): unknown;
};

const decimalStyle = 1;
const currencyStyle = 2;
const percentStyle = 3;
const accountingStyle = 10;
const roundHalfUp = 6;
// The iOS JavaScript runtime without Intl also lacks Unicode property escapes.
const directionalMarks = /[\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

function format(formatter: FoundationNumberFormatter, value: number): string {
  return formatter.stringFromNumber(value) ?? '';
}

function splitAffix(value: string, minus: string, negative: boolean): Intl.NumberFormatPart[] {
  const signIndex = negative ? value.indexOf(minus) : -1;
  if (signIndex === -1) return value ? [{ type: 'literal', value }] : [];
  const before = value.slice(0, signIndex);
  const after = value.slice(signIndex + minus.length);
  return [
    ...(before ? [{ type: 'literal' as const, value: before }] : []),
    { type: 'minusSign', value: minus },
    ...(after ? [{ type: 'literal' as const, value: after }] : []),
  ];
}

export function createFoundationNumericLocale(
  options: DsyNumericMaskOptions,
  presentation: Intl.NumberFormatOptions,
  shift: number,
): DsyNumericMaskLocale {
  if (typeof NSNumberFormatter === 'undefined') {
    throw new Error('Numeric masks require Intl.NumberFormat or iOS Foundation number formatting.');
  }

  const { locale, useGrouping, maximumFractionDigits } = options;
  // Foundation's component round trip also translates BCP 47 numbering-system extensions.
  const localeIdentifier = locale
    ? NSLocale.localeIdentifierFromComponents(NSLocale.componentsFromLocaleIdentifier(locale))
    : undefined;
  const nativeLocale = localeIdentifier
    ? NSLocale.localeWithLocaleIdentifier(localeIdentifier)
    : NSLocale.currentLocale;

  const digitFormat = new NSNumberFormatter();
  digitFormat.locale = nativeLocale;
  digitFormat.numberStyle = decimalStyle;
  digitFormat.usesGroupingSeparator = false;
  const glyphs = Array.from({ length: 10 }, (_, digit) => format(digitFormat, digit));
  const minus = digitFormat.minusSign?.replace(directionalMarks, '') || '-';
  const formatter = new NSNumberFormatter();
  formatter.locale = nativeLocale;
  const currency = presentation.style === 'currency';
  const percent = presentation.style === 'percent';
  if (currency) {
    const code = presentation.currency;
    if (!code || !/^[a-z]{3}$/i.test(code))
      throw new RangeError('Expected a three-letter currency code.');
    formatter.numberStyle =
      presentation.currencySign === 'accounting' ? accountingStyle : currencyStyle;
    formatter.currencyCode = code.toUpperCase();
    // Foundation selects its own localized symbol for both the standard and narrow display modes.
    if (presentation.currencyDisplay === 'code') formatter.currencySymbol = formatter.currencyCode;
  } else {
    formatter.numberStyle = percent ? percentStyle : decimalStyle;
  }

  const precision = Math.trunc(
    maximumFractionDigits ?? presentation.maximumFractionDigits ?? formatter.maximumFractionDigits,
  );
  if (!Number.isInteger(precision) || precision < 0 || precision > 100) {
    throw new RangeError('Expected maximumFractionDigits from 0 to 100.');
  }
  formatter.minimumFractionDigits = 0;
  formatter.maximumFractionDigits = precision;
  formatter.roundingMode = roundHalfUp;
  formatter.usesGroupingSeparator = true;
  const radix =
    (currency && formatter.currencyDecimalSeparator) || formatter.decimalSeparator || '.';
  const group = (currency && formatter.currencyGroupingSeparator) || formatter.groupingSeparator;
  const primaryGroup = formatter.groupingSize;
  const secondaryGroup = formatter.secondaryGroupingSize || primaryGroup;
  const scale = 10 ** shift;
  // Some locales leave the first thousands group intact at the default grouping setting.
  const groupsAtFirstWidth = group && format(formatter, 10 ** primaryGroup / scale).includes(group);
  const firstGroupedWidth = primaryGroup + (useGrouping === true || groupsAtFirstWidth ? 1 : 2);
  formatter.usesGroupingSeparator = useGrouping !== false;

  const signs = new Set(['-', '\u2212', minus]);
  const currencyOrPercent = currency
    ? formatter.currencySymbol
    : percent
      ? formatter.percentSymbol
      : undefined;
  const affixes = currencyOrPercent ? [currencyOrPercent] : [];
  const simpleAffix = currencyOrPercent?.replace(directionalMarks, '').trim();
  if (simpleAffix && simpleAffix !== currencyOrPercent) affixes.push(simpleAffix);

  function affixParts(negative: boolean) {
    const sample = format(formatter, (negative ? -1 : 1) / scale);
    const start = sample.indexOf(glyphs[1]);
    if (start === -1) return [[], []];
    const prefix = sample.slice(0, start);
    const suffix = sample.slice(start + glyphs[1].length);
    if (prefix.includes('(')) signs.add('(');
    return [splitAffix(prefix, minus, negative), splitAffix(suffix, minus, negative)];
  }
  const positive = affixParts(false);
  const negative = affixParts(true);

  function groupWidths(width: number): number[] {
    if (!group || !primaryGroup || useGrouping === false || width < firstGroupedWidth)
      return [width];
    const groups = [primaryGroup];
    for (let left = width - primaryGroup; left > 0; left -= secondaryGroup) {
      groups.push(Math.min(left, secondaryGroup));
    }
    return groups.reverse();
  }

  return {
    precision,
    glyphs,
    radix,
    group,
    minus,
    signs,
    affixes,
    integerParts(width, signed) {
      const [prefix, suffix] = signed ? negative : positive;
      const parts: Intl.NumberFormatPart[] = [...prefix];
      const widths = groupWidths(width);
      widths.forEach((length, index) => {
        if (index && group) parts.push({ type: 'group', value: group });
        parts.push({ type: 'integer', value: '1'.repeat(length) });
      });
      return [...parts, ...suffix];
    },
    formatNumber(value) {
      const text = format(formatter, value / scale);
      if (useGrouping !== true || !group || text.includes(group) || !primaryGroup) return text;
      // Foundation can suppress a single grouping separator even when useGrouping is explicitly true.
      const characters = Array.from(text);
      const isDigit = (character: string) => glyphs.includes(character);
      const firstDigit = characters.findIndex(isDigit);
      if (firstDigit === -1) return text;
      const firstSuffix = characters.findIndex(
        (character, index) => index > firstDigit && !isDigit(character),
      );
      const end = firstSuffix === -1 ? characters.length : firstSuffix;
      const digits = characters.slice(firstDigit, end);
      let offset = 0;
      const integer = groupWidths(digits.length)
        .map((width) => {
          const chunk = digits.slice(offset, offset + width).join('');
          offset += width;
          return chunk;
        })
        .join(group);
      return characters.slice(0, firstDigit).join('') + integer + characters.slice(end).join('');
    },
  };
}
