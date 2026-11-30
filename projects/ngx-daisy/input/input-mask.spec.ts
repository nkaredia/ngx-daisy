import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  COMPOSITION_BUFFER_MODE,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import {
  DsyInput,
  DsyInputMask,
  formatDsyInputMask,
  type DsyInputMaskPreset,
} from '@ngx-daisy/cdk/input';
import { vi } from 'vitest';

@Component({
  imports: [DsyInput, DsyInputMask, ReactiveFormsModule],
  providers: [{ provide: COMPOSITION_BUFFER_MODE, useValue: true }],
  template: `<input dsyInput dsyInputMask="phone-us" type="tel" [formControl]="phone" />`,
})
class ReactiveMaskHost {
  readonly phone = new FormControl('', { nonNullable: true });
}

@Component({
  imports: [DsyInputMask, FormsModule],
  template: `
    <input
      dsyInputMask="date-iso"
      [ngModel]="date()"
      (ngModelChange)="date.set($event)"
      [ngModelOptions]="{ updateOn: 'blur' }"
    />
    <button type="button">Continue</button>
  `,
})
class NgModelMaskHost {
  readonly date = signal('');
}

@Component({
  imports: [DsyInput, DsyInputMask, FormField],
  template: `
    <input dsyInput dsyInputMask="postal-ca" id="postal" [formField]="fields.postal" />
    <button type="button">Continue</button>
  `,
})
class SignalMaskHost {
  readonly model = signal({ postal: '' });
  readonly fields = form(this.model, (path) => required(path.postal));
}

@Component({
  imports: [DsyInputMask],
  template: `
    <input id="custom" [dsyInputMask]="{ pattern: 'AA-####' }" />
    <input id="zip" dsyInputMask="zip-us" />
    <input id="native-email" type="email" dsyInputMask="date-iso" />
    <input id="native-number" type="number" dsyInputMask="date-iso" />
    <input id="disabled" dsyInputMask="phone-us" disabled />
    <input id="readonly" dsyInputMask="phone-us" readonly />
  `,
})
class PlainMaskHost {}

function inputEvent(inputType: string, init: InputEventInit = {}): InputEvent {
  return new InputEvent('input', { inputType, bubbles: true, composed: true, ...init });
}

function edit(
  input: HTMLInputElement,
  value: string,
  inputType = 'insertText',
  caret = value.length,
): void {
  input.value = value;
  if (input.selectionStart !== null) input.setSelectionRange(caret, caret);
  input.dispatchEvent(inputEvent(inputType));
}

async function renderReactiveMask() {
  const fixture = TestBed.createComponent(ReactiveMaskHost);
  await fixture.whenStable();
  return {
    fixture,
    phone: fixture.componentInstance.phone,
    input: (fixture.nativeElement as HTMLElement).querySelector('input')!,
  };
}

describe('formatDsyInputMask', () => {
  it('inserts the literals of common presets and accepts already formatted values', () => {
    const samples: [DsyInputMaskPreset, string, string][] = [
      ['phone-us', '2125550199', '(212) 555-0199'],
      ['phone-us', '+1 (212) 555-0199', '(212) 555-0199'],
      ['phone-uk', '02079460958', '020 7946 0958'],
      ['phone-international', '442079460958', '+442079460958'],
      ['date-iso', '20261231', '2026-12-31'],
      ['date-us', '12312026', '12/31/2026'],
      ['date-eu', '31122026', '31/12/2026'],
      ['time-24h', '1730', '17:30'],
      ['time-seconds', '173045', '17:30:45'],
      ['zip-us', '12345', '12345'],
      ['zip-us', '123456789', '12345-6789'],
      ['postal-ca', 'k1a0b1', 'K1A 0B1'],
      ['ssn-us', '123456789', '123-45-6789'],
      ['card-expiry', '1235', '12/35'],
      ['card-cvc', '0012', '0012'],
      ['card-number', '378282246310005', '3782 822463 10005'],
      ['card-number', '4111111111111111234', '4111 1111 1111 1111 234'],
      ['iban', 'gb82west12345698765432', 'GB82 WEST 1234 5698 7654 32'],
    ];
    for (const [preset, raw, text] of samples) {
      expect(formatDsyInputMask(raw, preset)).toBe(text);
      expect(formatDsyInputMask(text, preset)).toBe(text);
    }
  });

  it('processes escaped literals and custom slots without adding characters to empty values', () => {
    const mask = { pattern: String.raw`\#AA-##*` };
    expect(formatDsyInputMask('Ab123z', mask)).toBe('#Ab-123');
    expect(formatDsyInputMask('#Ab-12z', mask)).toBe('#Ab-12z');
    expect(formatDsyInputMask('', mask)).toBe('');
    expect(formatDsyInputMask('abc', 'phone-us')).toBe('');
  });
});

describe('DsyInputMask', () => {
  it('normalizes a pasted value before the native Reactive Forms accessor receives it', async () => {
    const { fixture, phone, input } = await renderReactiveMask();
    const changes: string[] = [];
    phone.valueChanges.subscribe((value) => changes.push(value));
    input.focus();
    edit(input, '212 555-0199', 'insertFromPaste');
    await fixture.whenStable();

    expect(input.value).toBe('(212) 555-0199');
    expect(input.selectionStart).toBe(input.value.length);
    expect(phone.value).toBe('(212) 555-0199');
    expect(changes).toEqual(['(212) 555-0199']);

    edit(input, '(22) 555-0199', 'deleteContentBackward', 2);
    await fixture.whenStable();
    expect(input.value).toBe('(225) 550-199');
    expect(input.selectionStart).toBe(2);
    expect(phone.value).toBe('(225) 550-199');

    phone.reset('(415) 555-0130');
    await fixture.whenStable();
    expect(input.value).toBe('(415) 555-0130');
    edit(input, '');
    await fixture.whenStable();
    expect(phone.value).toBe('');
  });

  it('keeps native Signal Forms validation and touch state with the formatted model', async () => {
    const fixture = TestBed.createComponent(SignalMaskHost);
    await fixture.whenStable();
    const { fields, model } = fixture.componentInstance;
    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector('input')!;
    expect(fields.postal().invalid()).toBe(true);

    input.focus();
    edit(input, 'k1a0b1');
    host.querySelector('button')!.focus();
    await fixture.whenStable();
    expect(input.value).toBe('K1A 0B1');
    expect(model().postal).toBe('K1A 0B1');
    expect(fields.postal().invalid()).toBe(false);
    expect(fields.postal().touched()).toBe(true);
  });

  it('formats the field immediately and honors template-driven updateOn blur', async () => {
    const fixture = TestBed.createComponent(NgModelMaskHost);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const input = host.querySelector('input')!;
    input.focus();
    edit(input, '20261231');
    await fixture.whenStable();
    expect(input.value).toBe('2026-12-31');
    expect(fixture.componentInstance.date()).toBe('');

    host.querySelector('button')!.focus();
    await fixture.whenStable();
    expect(fixture.componentInstance.date()).toBe('2026-12-31');
  });

  it('deletes the adjacent editable character when deleting a ZIP separator', async () => {
    const fixture = TestBed.createComponent(PlainMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#zip')!;
    input.focus();

    const deleteAt = (
      caret: number,
      inputType: 'deleteContentBackward' | 'deleteContentForward',
    ) => {
      input.setSelectionRange(caret, caret);
      const event = new InputEvent('beforeinput', { inputType, bubbles: true, cancelable: true });
      if (input.dispatchEvent(event)) {
        // jsdom does not perform the browser default action after a synthetic beforeinput.
        const offset = input.selectionStart!;
        const start = inputType === 'deleteContentBackward' ? Math.max(0, offset - 1) : offset;
        input.setRangeText('', start, start + 1, 'start');
        input.dispatchEvent(inputEvent(inputType));
      }
    };

    edit(input, '123456789');
    deleteAt(6, 'deleteContentBackward');
    expect(input.value).toBe('12346-789');

    edit(input, '123456789');
    deleteAt(5, 'deleteContentForward');
    expect(input.value).toBe('12345-789');
  });

  it('leaves composition drafts alone and masks the committed text', async () => {
    const { fixture, input, phone } = await renderReactiveMask();
    input.focus();
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = '2125550199';
    input.dispatchEvent(inputEvent('insertCompositionText', { isComposing: true }));
    await fixture.whenStable();
    expect(input.value).toBe('2125550199');
    expect(phone.value).toBe('');

    input.dispatchEvent(
      new CompositionEvent('compositionend', { data: '2125550199', bubbles: true }),
    );
    await fixture.whenStable();
    expect(input.value).toBe('(212) 555-0199');
    expect(phone.value).toBe('(212) 555-0199');
  });

  it('does not expose unfinished composition text through Signal Forms', async () => {
    const fixture = TestBed.createComponent(SignalMaskHost);
    await fixture.whenStable();
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    input.focus();
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = 'k1a0b1';
    input.dispatchEvent(inputEvent('insertCompositionText', { isComposing: true }));
    await fixture.whenStable();
    expect(input.value).toBe('k1a0b1');
    expect(fixture.componentInstance.model().postal).toBe('');

    input.dispatchEvent(new CompositionEvent('compositionend', { data: 'k1a0b1', bubbles: true }));
    await vi.waitFor(() => expect(fixture.componentInstance.model().postal).toBe('K1A 0B1'));
    expect(input.value).toBe('K1A 0B1');
  });

  it('uses a custom mask on its own and respects unsupported types and unavailable inputs', async () => {
    const fixture = TestBed.createComponent(PlainMaskHost);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const custom = host.querySelector<HTMLInputElement>('#custom')!;
    edit(custom, 'a!B-12345');
    expect(custom.value).toBe('aB-1234');

    const email = host.querySelector<HTMLInputElement>('#native-email')!;
    edit(email, 'person@example.com');
    expect(email.value).toBe('person@example.com');

    for (const id of ['native-number', 'disabled', 'readonly']) {
      const input = host.querySelector<HTMLInputElement>(`#${id}`)!;
      edit(input, '2125550199');
      expect(input.value).toBe('2125550199');
    }
  });
});
