import { ChangeDetectionStrategy, Component, ViewEncapsulation, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, pattern } from '@angular/forms/signals';
import { DsyInputMask, formatDsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { cardNumberMask } from '@ngx-daisy/cdk/input-mask/card-number';

@Component({
  imports: [DsyInputMask, FormField],
  template: `<input
    type="text"
    inputmode="numeric"
    [dsyInputMask]="mask"
    [formField]="fields.cardNumber"
  />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class CardNumberMaskHost {
  readonly mask = cardNumberMask();
  readonly model = signal({ cardNumber: '' });
  readonly fields = form(this.model, (path) => {
    pattern(path.cardNumber, /^3[47]\d{2} \d{6} \d{5}$/);
  });
}

describe('card number mask', () => {
  const mask = cardNumberMask();

  it('formats common card layouts and keeps different lengths editable', () => {
    for (const [value, expected] of [
      ['378282246310005', '3782 822463 10005'],
      ['34000000000', '3400 000000 0'],
      ['36259600000004', '3625 960000 0004'],
      ['30950000000000', '3095 000000 0000'],
      ['3056930009020004', '3056 9300 0902 0004'],
      ['4111111111111', '4111 1111 1111 1'],
      ['4111111111111111111', '4111 1111 1111 1111 111'],
      ['5555555555554444', '5555 5555 5555 4444'],
      ['6011000991300009', '6011 0009 9130 0009'],
      ['3530111333300000', '3530 1113 3330 0000'],
      ['6243030000000001', '6243 0300 0000 0001'],
      ['0000000000000', '0000 0000 0000 0'],
      ['4782 822463 10005', '4782 8224 6310 005'],
    ]) {
      expect(formatDsyInputMask(value, mask)).toBe(expected);
      expect(formatDsyInputMask(expected, mask)).toBe(expected);
    }
  });

  it('normalizes pasted digits and separators and preserves significant malformed drafts', () => {
    expect(formatDsyInputMask(' ３７٨٢‑８۲۲٤٦٣\u00a010005 ', mask)).toBe('3782 822463 10005');
    expect(formatDsyInputMask(' ', mask)).toBe('');
    for (const value of [
      ' 3782 *22463 10005 ',
      '3782💳82246310005',
      '3782822463100059',
      '4111 1111 1111 1111 1111',
    ]) {
      expect(formatDsyInputMask(value, mask)).toBe(value);
    }
    expect(mask.format('37💳8').positions[2]).toEqual({
      source: 2,
      display: 2,
      sourceLength: 2,
      displayLength: 2,
    });
  });

  it('preserves a selection through paste and supports backspace at a brand-specific gap', async () => {
    const fixture = TestBed.createComponent(CardNumberMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('input')!;
    const { fields, model } = fixture.componentInstance;
    input.focus();
    input.value = '378282246310005';
    input.setSelectionRange(8, 12);
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }));
    await fixture.whenStable();

    expect(input.value).toBe('3782 822463 10005');
    expect([input.selectionStart, input.selectionEnd]).toEqual([9, 14]);
    expect(model().cardNumber).toBe(input.value);
    expect(fields.cardNumber().invalid()).toBe(false);

    input.setSelectionRange(12, 12);
    const backspace = new InputEvent('beforeinput', {
      bubbles: true,
      cancelable: true,
      inputType: 'deleteContentBackward',
    });
    expect(input.dispatchEvent(backspace)).toBe(false);
    await fixture.whenStable();

    expect(input.value).toBe('3782 822461 0005');
    expect(input.selectionStart).toBe(10);
    expect(model().cardNumber).toBe(input.value);
    expect(fields.cardNumber().invalid()).toBe(true);
  });
});
