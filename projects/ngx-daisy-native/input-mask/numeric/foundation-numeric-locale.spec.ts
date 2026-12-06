import { currencyMask } from '@ngx-daisy/native/input-mask/currency';
import { numberMask } from '@ngx-daisy/native/input-mask/number';
import { percentageMask } from '@ngx-daisy/native/input-mask/percentage';
import { afterEach, describe, expect, it, vi } from 'vitest';

const NumberFormat = Intl.NumberFormat;

class StubNumberFormatter {
  locale = 'en-US';
  numberStyle = 1;
  usesGroupingSeparator = false;
  currencyCode = 'USD';
  currencySymbol?: string;
  minimumFractionDigits = 0;
  maximumFractionDigits = 3;
  groupingSize = 3;

  get secondaryGroupingSize() {
    return this.locale === 'en-IN' ? 2 : 0;
  }

  get decimalSeparator() {
    return new NumberFormat(this.locale).formatToParts(1.5).find((part) => part.type === 'decimal')
      ?.value;
  }

  get groupingSeparator() {
    return this.part(1234567, 'group');
  }

  get percentSymbol() {
    return this.part(0.01, 'percentSign');
  }

  get minusSign() {
    // Formatter properties may include a bidi mark. The display retains it as a literal.
    return this.locale.startsWith('ar') ? '\u061c-' : '-';
  }

  stringFromNumber(value: number) {
    return this.formatter(this.usesGroupingSeparator ? undefined : false).format(value);
  }

  private formatter(useGrouping: false | undefined) {
    return new NumberFormat(this.locale, {
      style: this.numberStyle === 1 ? 'decimal' : this.numberStyle === 3 ? 'percent' : 'currency',
      currency: this.currencyCode,
      currencyDisplay: this.currencySymbol === this.currencyCode ? 'code' : 'symbol',
      currencySign: this.numberStyle === 10 ? 'accounting' : 'standard',
      minimumFractionDigits: this.minimumFractionDigits,
      maximumFractionDigits: this.maximumFractionDigits,
      useGrouping,
    });
  }

  private part(value: number, type: Intl.NumberFormatPartTypes) {
    return this.formatter(undefined)
      .formatToParts(value)
      .find((part) => part.type === type)?.value;
  }
}

function useFoundation() {
  vi.stubGlobal('Intl', undefined);
  vi.stubGlobal('NSNumberFormatter', StubNumberFormatter);
  vi.stubGlobal('NSLocale', {
    currentLocale: 'en-US',
    componentsFromLocaleIdentifier: (locale: string) => locale,
    localeIdentifierFromComponents: (locale: string) => locale,
    localeWithLocaleIdentifier: (locale: string) => locale,
  });
}

afterEach(() => vi.unstubAllGlobals());

describe('native numeric mask locale selection', () => {
  it('prefers Intl on supported runtimes', () => {
    const bridge = vi.fn();
    vi.stubGlobal('NSNumberFormatter', bridge);
    expect(numberMask({ locale: 'de-DE' }).format('1234,50').text).toBe('1.234,50');
    expect(bridge).not.toHaveBeenCalled();
  });

  it('preserves native grouping and arbitrarily long editing drafts without Intl', () => {
    useFoundation();
    const indian = numberMask({ locale: 'en-IN' });
    expect(indian.format('0012345678901234567.095').text).toBe('00,12,34,56,78,90,12,34,567.095');
    expect(indian.rawValue.parse('12,34,567.50')).toBe('1234567.50');

    const spanish = numberMask({ locale: 'es-ES' });
    expect(spanish.format('1234,5').text).toBe('1234,5');
    expect(spanish.format('12345,5').text).toBe('12.345,5');
    const grouped = numberMask({ locale: 'es-ES', useGrouping: true });
    expect(grouped.format('1234,5').text).toBe('1.234,5');
    expect(grouped.typedValue.format(1234.5)).toBe('1.234,5');
  });

  it('maps localized digits and ignores bidi controls when locating the editable sign', () => {
    useFoundation();
    const arabic = numberMask({ locale: 'ar-EG-u-nu-arab' });
    const { text, positions } = arabic.format('-1234.50');
    expect(text).toBe('\u061c-١٬٢٣٤٫٥٠');
    expect(positions[0]).toEqual({ source: 0, display: 1 });
    expect(arabic.rawValue.parse(text)).toBe('-1234.50');
  });

  it('retains accounting affixes and caret placement for typed currency and percentage points', () => {
    useFoundation();
    const currency = currencyMask({
      locale: 'en-US',
      currency: 'USD',
      currencySign: 'accounting',
      currencyDisplay: 'code',
    });
    expect(currency.format('-1234.50')).toMatchObject({
      text: '(USD\u00a01,234.50)',
      caretEnd: 13,
    });
    expect(currency.typedValue.parse('(USD\u00a01,234.50)')).toBe(-1234.5);

    const percentage = percentageMask({ locale: 'tr-TR' });
    expect(percentage.format('12,50').text).toBe('%12,50');
    expect(percentage.typedValue.parse('%12,50')).toBe(12.5);
    expect(percentage.typedValue.format(12.5)).toBe('%12,5');
  });
});
