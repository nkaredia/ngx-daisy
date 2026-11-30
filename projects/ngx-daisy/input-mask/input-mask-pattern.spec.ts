import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, pattern } from '@angular/forms/signals';
import { formatDsyInputMask as formatLegacyMask } from '@ngx-daisy/cdk/input';
import { DsyInputMask, formatDsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { hexColorMask } from '@ngx-daisy/cdk/input-mask/hex-color';
import { macAddressMask } from '@ngx-daisy/cdk/input-mask/mac-address';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';
import { uuidMask } from '@ngx-daisy/cdk/input-mask/uuid';

@Component({
  imports: [DsyInputMask, FormField],
  template: `
    <input id="letters" [dsyInputMask]="letters" [formField]="fields.letters" />
    <input id="color" [dsyInputMask]="color" [formField]="fields.color" />
  `,
})
class PatternMaskHost {
  readonly letters = patternMask({ pattern: 'L-L', tokens: { L: /\p{L}/u } });
  readonly color = hexColorMask();
  readonly model = signal({ letters: '', color: '' });
  readonly fields = form(this.model, (path) => {
    pattern(path.color, /^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i);
  });
}

function edit(input: HTMLInputElement, value: string, inputType = 'insertText') {
  input.value = value;
  input.setSelectionRange(value.length, value.length);
  input.dispatchEvent(new InputEvent('input', { inputType, bubbles: true, composed: true }));
}

describe('custom input mask patterns', () => {
  it('supports the default slots, escaped literals, and legacy literal brackets', () => {
    const mask = patternMask({ pattern: String.raw`\[A#*\]` });

    expect(formatDsyInputMask('', mask)).toBe('');
    expect(formatDsyInputMask('q4Z', mask)).toBe('[q4Z]');
    expect(formatDsyInputMask('[q4Z]', mask)).toBe('[q4Z]');
    expect(formatLegacyMask('q4Z', { pattern: '[A#*]' })).toBe('[q4Z]');
  });

  it('supports stateful regular expressions as custom tokens and matches a whole character', () => {
    const x = /x/gy;
    x.lastIndex = 1;
    const mask = patternMask({ pattern: 'X-X', tokens: { X: x } });
    const zeroWidth = patternMask({ pattern: 'X', tokens: { X: /(?=x)/ } });

    expect(formatDsyInputMask('x!x', mask)).toBe('x-x');
    expect(formatDsyInputMask('x-x', mask)).toBe('x-x');
    expect(formatDsyInputMask('x', zeroWidth)).toBe('');
    expect(x.lastIndex).toBe(1);
  });

  it('reserves required suffix slots while allowing partial and nested optional groups', () => {
    const optionalPrefix = patternMask({ pattern: '[AA-]##' });
    const optionalMiddle = patternMask({ pattern: '##[-##]/#' });
    const nestedGroup = patternMask({ pattern: '##[-##[/##]]' });

    expect(formatDsyInputMask('23', optionalPrefix)).toBe('23');
    expect(formatDsyInputMask('ab', optionalPrefix)).toBe('ab');
    expect(formatDsyInputMask('ab23', optionalPrefix)).toBe('ab-23');
    expect(formatDsyInputMask('123', optionalMiddle)).toBe('12/3');
    expect(formatDsyInputMask('12345', optionalMiddle)).toBe('12-34/5');
    expect(formatDsyInputMask('12-34/5', optionalMiddle)).toBe('12-34/5');
    expect(formatDsyInputMask('12345', nestedGroup)).toBe('12-34/5');
  });

  it('preserves a canonical suffix that also matches an optional token', () => {
    const optionalBeforeLetter = patternMask({ pattern: '[A]AX[#]' });
    const optionalAfterDigit = patternMask({ pattern: String.raw`#[A]\a` });
    const optionalBeforePrefix = patternMask({ pattern: '[A][A0]ZA' });
    const optionalBeforeLiteral = patternMask({ pattern: String.raw`[*#]\A` });

    expect(formatDsyInputMask('b', optionalBeforeLetter)).toBe('bX');
    expect(formatDsyInputMask('bX', optionalBeforeLetter)).toBe('bX');
    expect(formatDsyInputMask('1', optionalAfterDigit)).toBe('1a');
    expect(formatDsyInputMask('1a', optionalAfterDigit)).toBe('1a');
    expect(formatDsyInputMask('1b', optionalAfterDigit)).toBe('1ba');
    expect(formatDsyInputMask('A3', optionalBeforePrefix)).toBe('ZA');
    expect(formatDsyInputMask('ZA', optionalBeforePrefix)).toBe('ZA');
    expect(formatDsyInputMask('A-', optionalBeforeLiteral)).toBe('A');
    expect(formatDsyInputMask('A', optionalBeforeLiteral)).toBe('A');
  });

  it('maps astral custom tokens using UTF-16 positions and lengths', () => {
    const mask = patternMask({ pattern: '🧩-#', tokens: { '🧩': /\p{L}/u } });
    const result = mask.format('😀𝔘3');

    expect(result.text).toBe('𝔘-3');
    expect(result.positions).toHaveLength(2);
    expect(result.positions[0]).toMatchObject({
      source: 2,
      sourceLength: 2,
      display: 0,
      displayLength: 2,
    });
    expect(result.positions[1]).toMatchObject({ source: 4, display: 3 });
  });

  it('reports unbalanced optional groups, dangling escapes, and invalid token names', () => {
    for (const invalid of ['[##', '##]', '##\\']) {
      expect(() => patternMask({ pattern: invalid })).toThrow();
    }
    for (const invalid of ['AB', '[', ']', '\\']) {
      expect(() => patternMask({ pattern: '##', tokens: { [invalid]: /./ } })).toThrow();
    }
  });
});

describe('hexadecimal input mask formatters', () => {
  it('formats UUIDs in standard groups while preserving hex digit case', () => {
    const mask = uuidMask();
    const compact = 'f81D4FAE7dec11D0A76500a0c91e6bf6';
    const grouped = 'f81D4FAE-7dec-11D0-A765-00a0c91e6bf6';

    expect(formatDsyInputMask(compact, mask)).toBe(grouped);
    expect(formatDsyInputMask(grouped, mask)).toBe(grouped);
    expect(formatDsyInputMask('f81D4FAE7d', mask)).toBe('f81D4FAE-7d');
  });

  it('formats colon, hyphen, and dotted MAC addresses', () => {
    const compact = '0026e1aBcD02';

    expect(formatDsyInputMask(compact, macAddressMask())).toBe('00:26:e1:aB:cD:02');
    expect(formatDsyInputMask(compact, macAddressMask({ separator: '-' }))).toBe(
      '00-26-e1-aB-cD-02',
    );
    expect(formatDsyInputMask('00:26:e1:aB:cD:02', macAddressMask({ separator: '.' }))).toBe(
      '0026.e1aB.cD02',
    );
  });

  it('supports all four CSS hex lengths and permits intermediate edits', () => {
    const mask = hexColorMask();

    expect(formatDsyInputMask('', mask)).toBe('');
    for (const value of ['f80', 'f80c', 'ff8800', 'ff8800cc', 'f', 'ff880']) {
      expect(formatDsyInputMask(value, mask)).toBe(`#${value}`);
      expect(formatDsyInputMask(`#${value}`, mask)).toBe(`#${value}`);
    }
    expect(formatDsyInputMask('#Ff8800cC!9', mask)).toBe('#Ff8800cC');
  });
});

describe('pattern masks with Angular Forms', () => {
  it('deletes the whole editable glyph across a separator and restores the caret', async () => {
    const fixture = TestBed.createComponent(PatternMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '#letters',
    )!;
    input.focus();
    edit(input, '𝔘𝔫', 'insertFromPaste');
    await fixture.whenStable();
    expect(input.value).toBe('𝔘-𝔫');
    expect(input.selectionStart).toBe(5);
    expect(fixture.componentInstance.model().letters).toBe('𝔘-𝔫');

    input.setSelectionRange(3, 3);
    const backspace = new InputEvent('beforeinput', {
      inputType: 'deleteContentBackward',
      bubbles: true,
      cancelable: true,
    });
    expect(input.dispatchEvent(backspace)).toBe(false);
    await fixture.whenStable();
    expect(input.value).toBe('𝔫');
    expect(input.selectionStart).toBe(0);
    expect(fixture.componentInstance.model().letters).toBe('𝔫');
  });

  it('passes formatted drafts to Signal Forms for independent validation', async () => {
    const fixture = TestBed.createComponent(PatternMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#color')!;
    const { model, fields } = fixture.componentInstance;

    edit(input, 'f0');
    await fixture.whenStable();
    expect(input.value).toBe('#f0');
    expect(input.selectionStart).toBe(3);
    expect(model().color).toBe('#f0');
    expect(fields.color().invalid()).toBe(true);

    edit(input, '#f0A');
    await fixture.whenStable();
    expect(model().color).toBe('#f0A');
    expect(fields.color().invalid()).toBe(false);
  });
});
