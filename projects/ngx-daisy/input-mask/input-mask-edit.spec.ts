import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import {
  applyDsyInputMaskEdit,
  DsyInputMask,
  getDsyInputMaskEditableValue,
} from '@ngx-daisy/cdk/input-mask';
import { ipv4Mask } from '@ngx-daisy/cdk/input-mask/ipv4';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';
import { predicateMask } from '@ngx-daisy/cdk/input-mask/predicate';

@Component({
  imports: [DsyInputMask, FormField],
  template: `<textarea [dsyInputMask]="mask" [formField]="fields.lines"></textarea>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
class MaskedTextareaHost {
  readonly mask = predicateMask(/[A-Z0-9\n-]{0,24}/);
  readonly model = signal({ lines: '' });
  readonly fields = form(this.model);
}

describe('input mask edits', () => {
  it('remaps a selection across an inserted literal without a DOM target', () => {
    const mask = patternMask({ pattern: 'AA-##' });

    expect(
      applyDsyInputMaskEdit({ value: 'AB12', selectionStart: 2, selectionEnd: 4 }, mask),
    ).toEqual({ value: 'AB-12', selectionStart: 2, selectionEnd: 5, accepted: true });
  });

  it('returns the prior value and selection on rejected edits', () => {
    const mask = ipv4Mask();
    const previous = '192.168.1.8';

    expect(
      applyDsyInputMaskEdit({ value: 'a', selectionStart: 1, selectionEnd: 1 }, mask, {
        inputType: 'insertText',
        previousValue: previous,
        selectionStart: 0,
        selectionEnd: previous.length,
      }),
    ).toEqual({
      value: previous,
      selectionStart: 0,
      selectionEnd: previous.length,
      accepted: false,
    });
  });

  it('uses formatter positions to read editable text including Unicode characters', () => {
    const mask = patternMask({ pattern: 'E-##', tokens: { E: /📦/u } });

    expect(getDsyInputMaskEditableValue('📦-12', mask)).toBe('📦12');
    expect(getDsyInputMaskEditableValue('192.168.1.8', ipv4Mask())).toBe('192.168.1.8');
  });

  it('applies masks to a native textarea with the existing Signal Forms binding', async () => {
    const fixture = TestBed.createComponent(MaskedTextareaHost);
    await fixture.whenStable();
    const textarea = (fixture.nativeElement as HTMLElement).querySelector('textarea')!;
    textarea.value = 'A1-32\nB2-37';
    textarea.setSelectionRange(11, 11);
    textarea.dispatchEvent(
      new InputEvent('input', { bubbles: true, inputType: 'insertFromPaste' }),
    );
    await fixture.whenStable();

    expect(fixture.componentInstance.model().lines).toBe('A1-32\nB2-37');
    expect(
      textarea.dispatchEvent(
        new InputEvent('beforeinput', { data: '?', inputType: 'insertText', cancelable: true }),
      ),
    ).toBe(false);
    expect(textarea.value).toBe(fixture.componentInstance.model().lines);
  });
});
