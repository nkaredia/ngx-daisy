import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { DsyInputMask as CompatibilityInputMask } from '@ngx-daisy/cdk/input';
import { DsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { currencyMask } from '@ngx-daisy/cdk/input-mask/currency';
import { numberMask } from '@ngx-daisy/cdk/input-mask/number';
import { percentageMask } from '@ngx-daisy/cdk/input-mask/percentage';

@Component({
  imports: [DsyInputMask, ReactiveFormsModule],
  template: `<input [dsyInputMask]="mask" [formControl]="amount" inputmode="decimal" />`,
})
class ReactiveNumberHost {
  readonly mask = numberMask({ locale: 'de-DE' });
  readonly amount = new FormControl('', { nonNullable: true });
}

@Component({
  imports: [DsyInputMask, FormField],
  template: `
    <input [dsyInputMask]="mask" [formField]="fields.rate" inputmode="decimal" />
    <button type="button">Continue</button>
  `,
})
class SignalPercentageHost {
  readonly mask = percentageMask({ locale: 'en-US' });
  readonly model = signal({ rate: '' });
  readonly fields = form(this.model, (path) => required(path.rate));
}

@Component({
  imports: [CompatibilityInputMask],
  template: `
    <input id="phone" dsyInputMask="phone-us" />
    <input id="number" [dsyInputMask]="mask" />
  `,
})
class MixedMasksHost {
  readonly mask = numberMask({ locale: 'en-US' });
}

function edit(
  input: HTMLInputElement,
  value: string,
  inputType = 'insertText',
  caret = value.length,
) {
  input.value = value;
  input.setSelectionRange(caret, caret);
  input.dispatchEvent(new InputEvent('input', { inputType, bubbles: true, composed: true }));
}

describe('locale-aware input mask formatters', () => {
  it('uses each locale’s grouping, decimal separator and digits', () => {
    const indian = numberMask({ locale: 'en-IN' });
    const german = numberMask({ locale: 'de-DE' });
    const french = numberMask({ locale: 'fr-FR' });
    const arabic = numberMask({ locale: 'ar-EG-u-nu-arab' });

    expect(indian.format('1234567.89').text).toBe('12,34,567.89');
    expect(german.format('1234567,89').text).toBe('1.234.567,89');
    expect(french.format('1234567,89').text).toBe('1\u202f234\u202f567,89');
    expect(arabic.format('1234٫50').text).toBe('١٬٢٣٤٫٥٠');
    expect(arabic.format('١٬٢٣٤٫٥٠').text).toBe('١٬٢٣٤٫٥٠');
  });

  it('preserves numeric editing drafts and limits precision without rounding', () => {
    const mask = numberMask({ locale: 'en-US' });
    for (const value of ['', '-', '-0.', '12.', '12.00']) {
      expect(mask.format(value).text).toBe(value);
    }
    expect(mask.format('12345678901234567890.1239').text).toBe('12,345,678,901,234,567,890.123');

    const unsigned = numberMask({
      locale: 'en-US',
      allowNegative: false,
      maximumFractionDigits: 1,
      useGrouping: false,
    });
    expect(unsigned.format('-1234.59').text).toBe('1234.5');
  });

  it('uses locale grouping thresholds by default', () => {
    const spanish = numberMask({ locale: 'es-ES' });
    expect(spanish.format('1234,5').text).toBe('1234,5');
    expect(spanish.format('12345,5').text).toBe('12.345,5');
  });

  it('locates editable characters after adding grouping and affixes', () => {
    const { text, positions } = currencyMask({ locale: 'en-US', currency: 'USD' }).format(
      '1234.50',
    );
    expect(text).toBe('$1,234.50');
    expect(positions.map(({ source }) => source)).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(positions.map(({ display }) => display)).toEqual([1, 3, 4, 5, 6, 7, 8]);
  });

  it('places currency markers by locale and uses the currency’s default maximum precision', () => {
    const usd = currencyMask({ locale: 'en-US', currency: 'USD' });
    const euro = currencyMask({ locale: 'de-DE', currency: 'EUR' });
    const yen = currencyMask({ locale: 'ja-JP', currency: 'JPY' });
    const accounting = currencyMask({
      locale: 'en-US',
      currency: 'USD',
      currencySign: 'accounting',
    });

    expect(usd.format('1234.509').text).toBe('$1,234.50');
    expect(euro.format('1234,50').text).toBe('1.234,50\u00a0€');
    expect(euro.format('1.234,50\u00a0€').text).toBe('1.234,50\u00a0€');
    expect(yen.format('1234.5').text).toBe('￥1,234');
    expect(accounting.format('-1234.50').text).toBe('($1,234.50)');
    expect(accounting.format('($1,234.50)').text).toBe('($1,234.50)');
  });

  it('recognizes punctuation belonging to a localized currency abbreviation', () => {
    const locale = 'ar-AE-u-nu-arab';
    const options = { locale, currency: 'AED' };
    const formatted = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: options.currency,
      minimumFractionDigits: 0,
    }).format(1234);
    const mask = currencyMask(options);

    expect(mask.format('1234').text).toBe(formatted);
    expect(mask.format(formatted).text).toBe(formatted);
  });

  it('edits percentage points and preserves each locale’s percent placement', () => {
    const us = percentageMask({ locale: 'en-US' });
    const french = percentageMask({ locale: 'fr-FR' });
    const turkish = percentageMask({ locale: 'tr-TR' });

    expect(us.format('').text).toBe('');
    expect(us.format('12.509').text).toBe('12.50%');
    expect(us.format('12.50%').text).toBe('12.50%');
    expect(us.format('100').text).toBe('100%');
    expect(french.format('12,5').text).toBe('12,5\u00a0%');
    expect(turkish.format('12,5').text).toBe('%12,5');
  });

  it('round trips raw ASCII digits and radix through localized numeric display', () => {
    const german = numberMask({ locale: 'de-DE' });
    const arabic = numberMask({ locale: 'ar-EG-u-nu-arab' });

    expect(german.format(german.rawValue.format('001234.50')).text).toBe('001.234,50');
    expect(german.rawValue.parse('001.234,50')).toBe('001234.50');
    expect(german.rawValue.parse('-0,')).toBe('-0.');
    expect(arabic.format(arabic.rawValue.format('1234.50')).text).toBe('١٬٢٣٤٫٥٠');
    expect(arabic.rawValue.parse('١٬٢٣٤٫٥٠')).toBe('1234.50');
  });

  it('uses major currency units and percentage points in typed values', () => {
    const accounting = currencyMask({
      locale: 'en-US',
      currency: 'USD',
      currencySign: 'accounting',
    });
    const percent = percentageMask({ locale: 'tr-TR' });

    expect(accounting.rawValue.parse('($1,234.50)')).toBe('-1234.50');
    expect(accounting.typedValue.parse('($1,234.50)')).toBe(-1234.5);
    expect(accounting.format(accounting.typedValue.format(-1234.5)).text).toBe('($1,234.5)');
    expect(percent.rawValue.parse('%12,50')).toBe('12.50');
    expect(percent.typedValue.parse('%12,50')).toBe(12.5);
    expect(percent.format(percent.typedValue.format(12.5)).text).toBe('%12,5');
  });

  it('preserves incomplete raw drafts and represents empty or nonfinite typed values as null', () => {
    const mask = numberMask({ locale: 'en-US' });
    const unsigned = numberMask({ locale: 'en-US', allowNegative: false });

    for (const draft of ['', '-', '-.', '.']) {
      expect(mask.rawValue.parse(draft)).toBe(draft);
      expect(mask.typedValue.parse(draft)).toBeNull();
    }
    expect(mask.typedValue.parse('0.')).toBe(0);
    expect(mask.typedValue.parse('9'.repeat(400))).toBeNull();
    expect(mask.typedValue.format(0)).toBe('0');
    for (const value of [null, NaN, Infinity, -Infinity]) {
      expect(mask.typedValue.format(value)).toBe('');
    }
    expect(unsigned.typedValue.format(-1)).toBe('');
  });
});

describe('numeric masks with Angular Forms', () => {
  it('formats paste and mid-value edits before Reactive Forms reads the visible string', async () => {
    const fixture = TestBed.createComponent(ReactiveNumberHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    const { amount } = fixture.componentInstance;
    const changes: string[] = [];
    amount.valueChanges.subscribe((value) => changes.push(value));

    input.focus();
    edit(input, '12345,6', 'insertFromPaste');
    await fixture.whenStable();
    expect(input.value).toBe('12.345,6');
    expect(input.selectionStart).toBe(input.value.length);
    expect(changes).toEqual(['12.345,6']);

    edit(input, '12.1345,6', 'insertText', 4);
    await fixture.whenStable();
    expect(input.value).toBe('121.345,6');
    expect(input.selectionStart).toBe(3);
    expect(amount.value).toBe('121.345,6');
  });

  it('deletes an adjacent digit when backspacing across a locale grouping separator', async () => {
    const fixture = TestBed.createComponent(ReactiveNumberHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    input.focus();
    edit(input, '12345,6');
    input.setSelectionRange(3, 3);

    const deletion = new InputEvent('beforeinput', {
      inputType: 'deleteContentBackward',
      bubbles: true,
      cancelable: true,
    });
    expect(input.dispatchEvent(deletion)).toBe(false);
    await fixture.whenStable();
    expect(input.value).toBe('1.345,6');
    expect(input.selectionStart).toBe(1);
    expect(fixture.componentInstance.amount.value).toBe('1.345,6');
  });

  it('keeps Signal Forms touch and required state with the formatted percentage', async () => {
    const fixture = TestBed.createComponent(SignalPercentageHost);
    await fixture.whenStable();
    const { fields, model } = fixture.componentInstance;
    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector('input')!;
    expect(fields.rate().invalid()).toBe(true);

    input.focus();
    edit(input, '12.5');
    expect(input.selectionStart).toBe(4);

    input.setRangeText('6', input.selectionStart!, input.selectionEnd!, 'end');
    input.dispatchEvent(new InputEvent('input', { inputType: 'insertText', bubbles: true }));
    expect(input.selectionStart).toBe(5);
    host.querySelector('button')!.focus();
    await fixture.whenStable();
    expect(input.value).toBe('12.56%');
    expect(model().rate).toBe('12.56%');
    expect(fields.rate().invalid()).toBe(false);
    expect(fields.rate().touched()).toBe(true);

    edit(input, '', 'deleteContentBackward');
    await fixture.whenStable();
    expect(model().rate).toBe('');
    expect(fields.rate().invalid()).toBe(true);
  });

  it('accepts string presets and opt-in formatters in the same compatibility component', async () => {
    const fixture = TestBed.createComponent(MixedMasksHost);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const phone = host.querySelector<HTMLInputElement>('#phone')!;
    const number = host.querySelector<HTMLInputElement>('#number')!;

    edit(phone, '2125550199');
    edit(number, '1234.5');
    expect(phone.value).toBe('(212) 555-0199');
    expect(number.value).toBe('1,234.5');
  });
});
