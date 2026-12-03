import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, pattern } from '@angular/forms/signals';
import { DsyInputMask, formatDsyInputMask } from '@ngx-daisy/cdk/input-mask';
import { ipv4Mask } from '@ngx-daisy/cdk/input-mask/ipv4';
import { ukPostcodeMask } from '@ngx-daisy/cdk/input-mask/uk-postcode';

const octet = '(?:25[0-5]|2[0-4]\\d|1\\d{2}|[1-9]?\\d)';

@Component({
  imports: [DsyInputMask, FormField],
  template: `
    <input id="ipv4" [dsyInputMask]="ipv4" [formField]="fields.ipv4" />
    <input id="postcode" [dsyInputMask]="postcode" [formField]="fields.postcode" />
  `,
})
class VariableMaskHost {
  readonly ipv4 = ipv4Mask();
  readonly postcode = ukPostcodeMask();
  readonly model = signal({ ipv4: '', postcode: '' });
  readonly fields = form(this.model, (path) => {
    pattern(path.ipv4, new RegExp(`^${octet}(?:\\.${octet}){3}$`));
    pattern(path.postcode, /^(?:[A-Z]{1,2}\d[\dA-Z]? \d[A-Z]{2}|GIR 0AA)$/);
  });
}

function inputEvent(input: HTMLInputElement, inputType: string) {
  input.dispatchEvent(new InputEvent('input', { inputType, bubbles: true, composed: true }));
}

function edit(
  input: HTMLInputElement,
  value: string,
  inputType: string,
  start = value.length,
  end = start,
) {
  input.value = value;
  input.setSelectionRange(start, end);
  inputEvent(input, inputType);
}

function backspace(input: HTMLInputElement): boolean {
  return input.dispatchEvent(
    new InputEvent('beforeinput', {
      inputType: 'deleteContentBackward',
      bubbles: true,
      cancelable: true,
    }),
  );
}

describe('variable-length input masks', () => {
  it('normalizes IPv4 spacing without guessing octet boundaries', () => {
    const mask = ipv4Mask();

    for (const [input, expected] of [
      ['', ''],
      ['1.22.233.4', '1.22.233.4'],
      [' 192 . 168 . 1 . 42 ', '192.168.1.42'],
      ['１９２．１６８．１．１０', '192.168.1.10'],
      ['192。168。1。10', '192.168.1.10'],
      ['192 .', '192.'],
      ['192..1.42', '192..1.42'],
      ['255.255.255.255', '255.255.255.255'],
      ['192168100254', '192.168.100.254'],
      ['１９２１６８１００２５４', '192.168.100.254'],
    ]) {
      expect(formatDsyInputMask(input, mask)).toBe(expected);
      expect(formatDsyInputMask(expected, mask)).toBe(expected);
    }
  });

  it('rejects IPv4 text outside the editable shape and leaves numeric range to validation', () => {
    const mask = ipv4Mask();

    for (const value of [
      '1921681420009',
      'abc192168100254',
      '192-168.1.42',
      '192.168.1.4234',
      '192.168.1.42.5',
      '192.168.1.42.',
      '192.168.1.42:8080',
      '192.168.1.42/24',
      '192.16 8.1.42',
      '192.168.1.42💡',
    ]) {
      expect(mask.acceptsEdit?.(value)).toBe(false);
      expect(formatDsyInputMask(value, mask)).toBe('');
    }
    for (const value of ['256.168.1.42', '012.168.1.42']) {
      expect(formatDsyInputMask(value, mask)).toBe(value);
    }
  });

  it('normalizes the six UK postcode shapes and the GIR exception', () => {
    const mask = ukPostcodeMask();

    for (const [compact, expected] of [
      ['m11ae', 'M1 1AE'],
      ['m601nw', 'M60 1NW'],
      ['w1a1hq', 'W1A 1HQ'],
      ['cr26xh', 'CR2 6XH'],
      ['dn551pt', 'DN55 1PT'],
      ['ec1a1bb', 'EC1A 1BB'],
      ['gir0aa', 'GIR 0AA'],
    ]) {
      expect(formatDsyInputMask(compact, mask)).toBe(expected);
      expect(formatDsyInputMask(expected, mask)).toBe(expected);
    }
    expect(formatDsyInputMask(' sw1a\u00a0\t 1aa ', mask)).toBe('SW1A 1AA');
    expect(formatDsyInputMask('sw1a-1aa', mask)).toBe('SW1A 1AA');
    expect(formatDsyInputMask('sw1 a1aa', mask)).toBe('SW1A 1AA');
  });

  it('uses an explicit postcode boundary in ambiguous and malformed drafts', () => {
    const mask = ukPostcodeMask();

    expect(formatDsyInputMask('', mask)).toBe('');
    expect(formatDsyInputMask('sw11', mask)).toBe('SW11');
    expect(formatDsyInputMask('sw1 ', mask)).toBe('SW1 ');
    expect(formatDsyInputMask('sw1 1', mask)).toBe('SW1 1');
    expect(formatDsyInputMask('sw11a', mask)).toBe('SW1 1A');
    expect(formatDsyInputMask('m1 11aa', mask)).toBe('M1 11AA');
    expect(formatDsyInputMask('m1x! 1aa', mask)).toBe('M1X!1AA');
  });
});

describe('variable-length input masks with Angular Forms', () => {
  it('inserts IPv4 dots during continuous typing and bounds the value to four octets', async () => {
    const fixture = TestBed.createComponent(VariableMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#ipv4')!;
    const { model } = fixture.componentInstance;
    input.focus();

    const insert = (data: string, inputType = 'insertText') => {
      const allowed = input.dispatchEvent(
        new InputEvent('beforeinput', { inputType, data, cancelable: true }),
      );
      if (allowed) {
        input.setRangeText(data, input.selectionStart!, input.selectionEnd!, 'end');
        inputEvent(input, inputType);
      }
      return allowed;
    };

    expect(insert('a')).toBe(false);
    expect(input.value).toBe('');
    for (const digit of '192168100254') expect(insert(digit)).toBe(true);
    await fixture.whenStable();
    expect(input.value).toBe('192.168.100.254');
    expect(input.selectionStart).toBe(15);
    expect(model().ipv4).toBe(input.value);
    expect(insert('7')).toBe(false);
    expect(insert('Z')).toBe(false);

    input.select();
    expect(insert('192.168.100254', 'insertFromPaste')).toBe(false);
    expect(input.value).toBe('192.168.100.254');
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 15]);

    expect(insert('100200250255', 'insertFromPaste')).toBe(true);
    await fixture.whenStable();
    expect(input.value).toBe('100.200.250.255');
    expect(model().ipv4).toBe(input.value);
  });

  it('rejects invalid IPv4 edits without replacing digits or changing the form value', async () => {
    const fixture = TestBed.createComponent(VariableMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#ipv4')!;
    const { model } = fixture.componentInstance;
    input.focus();
    model.update((value) => ({ ...value, ipv4: '192.168.1.42' }));
    await fixture.whenStable();

    input.setSelectionRange(3, 3);
    expect(
      input.dispatchEvent(
        new InputEvent('beforeinput', { inputType: 'insertText', data: '-', cancelable: true }),
      ),
    ).toBe(false);
    expect(input.value).toBe('192.168.1.42');
    expect(input.selectionStart).toBe(3);

    for (const [inputType, text, start, end] of [
      ['insertText', '192-.168.1.42', 3, 3],
      ['insertText', '192.1768.1.42', 5, 5],
      ['insertText', '192.168.1.42.', 12, 12],
      ['insertFromPaste', '192.168.1.42/24', 0, 12],
    ] as const) {
      input.setSelectionRange(start, end, 'backward');
      input.dispatchEvent(new InputEvent('beforeinput', { inputType, cancelable: true }));
      edit(input, text, inputType);
      await fixture.whenStable();
      expect(input.value).toBe('192.168.1.42');
      expect([input.selectionStart, input.selectionEnd]).toEqual([start, end]);
      expect(model().ipv4).toBe(input.value);
    }
  });

  it('stores the formatted IPv4 value, preserves the caret, and leaves ranges to validators', async () => {
    const fixture = TestBed.createComponent(VariableMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#ipv4')!;
    const { model, fields } = fixture.componentInstance;
    input.focus();

    edit(input, ' 192 . 168 . 1 . 42 ', 'insertFromPaste', 6);
    await fixture.whenStable();
    expect(input.value).toBe('192.168.1.42');
    expect(input.selectionStart).toBe(4);
    expect(model().ipv4).toBe('192.168.1.42');
    expect(fields.ipv4().invalid()).toBe(false);

    edit(input, '256.168.1.42', 'insertFromPaste');
    await fixture.whenStable();
    expect(input.value).toBe('256.168.1.42');
    expect(model().ipv4).toBe('256.168.1.42');
    expect(fields.ipv4().invalid()).toBe(true);
  });

  it('lets native backspace remove a user-entered IPv4 dot', async () => {
    const fixture = TestBed.createComponent(VariableMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#ipv4')!;
    input.focus();
    edit(input, '1.22.233.4', 'insertFromPaste');
    await fixture.whenStable();

    input.setSelectionRange(2, 2);
    expect(backspace(input)).toBe(true);
    input.setRangeText('', 1, 2, 'end');
    inputEvent(input, 'deleteContentBackward');
    await fixture.whenStable();
    expect(input.value).toBe('122.233.4');
    expect(input.selectionStart).toBe(1);
    expect(fixture.componentInstance.model().ipv4).toBe('122.233.4');
  });

  it('maps postcode selection across the inserted space and edits the adjacent character', async () => {
    const fixture = TestBed.createComponent(VariableMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '#postcode',
    )!;
    const { model, fields } = fixture.componentInstance;
    input.focus();

    edit(input, 'sw1a1aa', 'insertFromPaste', 2, 5);
    await fixture.whenStable();
    expect(input.value).toBe('SW1A 1AA');
    expect([input.selectionStart, input.selectionEnd]).toEqual([2, 6]);
    expect(model().postcode).toBe('SW1A 1AA');
    expect(fields.postcode().invalid()).toBe(false);

    input.setSelectionRange(5, 5);
    expect(backspace(input)).toBe(false);
    await fixture.whenStable();
    expect(input.value).toBe('SW1 1AA');
    expect(input.selectionStart).toBe(3);
    expect(model().postcode).toBe('SW1 1AA');

    edit(input, 'sw11a', 'insertFromPaste');
    await fixture.whenStable();
    expect(input.value).toBe('SW1 1A');
    expect(model().postcode).toBe('SW1 1A');
    expect(fields.postcode().invalid()).toBe(true);
  });
});
