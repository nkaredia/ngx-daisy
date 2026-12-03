import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, pattern } from '@angular/forms/signals';
import { DsyInputMask, formatDsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { phoneMask } from '@ngx-daisy/cdk/input-mask/phone';

@Component({
  imports: [DsyInputMask, FormField],
  template: `<input type="tel" [dsyInputMask]="mask" [formField]="fields.phone" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class PhoneMaskHost {
  readonly mask = phoneMask({ country: 'US' });
  readonly model = signal({ phone: '' });
  readonly fields = form(this.model, (path) => {
    pattern(path.phone, /^\(\d{3}\) \d{3}-\d{4}$/);
  });
}

describe('phone mask', () => {
  it('formats variable-length national numbers and international numbers with their own plan', () => {
    const us = phoneMask({ country: 'US' });
    const gb = phoneMask({ country: 'GB' });
    const international = phoneMask();

    for (const [mask, input, expected] of [
      [us, '', ''],
      [us, '2', '2'],
      [us, '213', '(213)'],
      [us, '2133', '(213) 3'],
      [us, '(213)3', '(213) 3'],
      [us, '(213) 373-4253', '(213) 373-4253'],
      [us, '12133734253', '1 (213) 373-4253'],
      [us, '２１３٣٧٣٤٢٥٣', '(213) 373-4253'],
      [gb, '02079460958', '020 7946 0958'],
      [gb, '07911123456', '07911 123456'],
      [gb, '00442079460958', '00 44 20 7946 0958'],
      [us, '+', '+'],
      [us, '+442079460958', '+44 20 7946 0958'],
      [international, '+33142685300', '+33 1 42 68 53 00'],
      [international, '2133734253', '2133734253'],
      [international, '(213) 373-4253', '(213) 373-4253'],
    ] as const) {
      expect(formatDsyInputMask(input, mask)).toBe(expected);
      expect(formatDsyInputMask(expected, mask)).toBe(expected);
    }
  });

  it('keeps significant unsupported characters, extensions and excess digits editable', () => {
    const mask = phoneMask({ country: 'US' });

    for (const value of [
      '1-800-FLOWERS',
      'tel:+12133734253;ext=327',
      '(213) 373-4253 ext. 327',
      '++12133734253',
      '213+3734253',
      '2133734253123',
    ]) {
      expect(formatDsyInputMask(value, mask)).toBe(value);
    }
    expect(mask.format('+44 20').positions[0]).toEqual({ source: 0, display: 0 });
  });

  it('maps paste selection across inserted punctuation and removes adjacent data on backspace', async () => {
    const fixture = TestBed.createComponent(PhoneMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('input')!;
    const { model, fields } = fixture.componentInstance;
    input.focus();

    const paste = (value: string, start = value.length, end = start) => {
      input.value = value;
      input.setSelectionRange(start, end);
      input.dispatchEvent(
        new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertFromPaste' }),
      );
    };
    const backspace = () =>
      input.dispatchEvent(
        new InputEvent('beforeinput', {
          bubbles: true,
          cancelable: true,
          inputType: 'deleteContentBackward',
        }),
      );

    paste('2133734253', 1, 4);
    await fixture.whenStable();
    expect(input.value).toBe('(213) 373-4253');
    expect([input.selectionStart, input.selectionEnd]).toEqual([2, 7]);
    expect(model().phone).toBe('(213) 373-4253');
    expect(fields.phone().invalid()).toBe(false);

    input.setSelectionRange(5, 5);
    expect(backspace()).toBe(false);
    await fixture.whenStable();
    expect(input.value).toBe('(213) 734-253');
    expect(input.selectionStart).toBe(3);
    expect(model().phone).toBe('(213) 734-253');
    expect(fields.phone().invalid()).toBe(true);

    paste('213');
    await fixture.whenStable();
    expect(input.value).toBe('(213)');
    expect(input.selectionStart).toBe(5);
    expect(backspace()).toBe(false);
    await fixture.whenStable();
    expect(input.value).toBe('21');
    expect(input.selectionStart).toBe(2);
    expect(model().phone).toBe('21');
  });
});
