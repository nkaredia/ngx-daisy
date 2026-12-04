import {
  ChangeDetectionStrategy,
  Component,
  computed,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  COMPOSITION_BUFFER_MODE,
  FormControl,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { DsyInputMask, type DsyInputMaskFormatter } from '@ngx-daisy/cdk/input-mask';
import { dateMask } from '@ngx-daisy/cdk/input-mask/date';
import { DsyInputMaskValue } from '@ngx-daisy/cdk/input-mask/forms';
import { numberMask } from '@ngx-daisy/cdk/input-mask/number';
import { patternMask } from '@ngx-daisy/cdk/input-mask/pattern';
import { DsyInputMask as DsyPresetInputMask } from '@ngx-daisy/cdk/input-mask/presets';
import { vi } from 'vitest';

@Component({
  imports: [DsyInputMask, DsyInputMaskValue, FormField],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <input id="formatted" [dsyInputMask]="codeMask" [formField]="fields.formatted" />
    <textarea
      id="raw"
      [dsyInputMask]="rawMask()"
      dsyInputMaskValue="raw"
      [formField]="fields.raw"
    ></textarea>
    <input
      id="amount"
      [dsyInputMask]="amountMask()"
      dsyInputMaskValue="typed"
      [formField]="fields.amount"
    />
    <input id="date" [dsyInputMask]="dayMask" dsyInputMaskValue="typed" [formField]="fields.date" />
  `,
})
class SignalMaskValueHost {
  readonly codeMask = patternMask({ pattern: 'AA-####' });
  readonly rawMask = signal<DsyInputMaskFormatter | null>(this.codeMask);
  readonly locale = signal('de-DE');
  readonly amountMask = computed(() => numberMask({ locale: this.locale() }));
  readonly dayMask = dateMask();
  readonly model = signal<{
    formatted: string;
    raw: string;
    amount: number | null;
    date: Date | null;
  }>({ formatted: 'AB-1234', raw: 'CD5678', amount: 1234.5, date: new Date('2024-02-29') });
  readonly fields = form(this.model);
}

@Component({
  imports: [DsyInputMask, DsyInputMaskValue, ReactiveFormsModule],
  providers: [{ provide: COMPOSITION_BUFFER_MODE, useValue: true }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `<input [dsyInputMask]="mask" dsyInputMaskValue="typed" [formControl]="amount" />`,
})
class ReactiveMaskValueHost {
  readonly mask = numberMask({ locale: 'en-US' });
  readonly amount = new FormControl<number | null>(1200.5);
}

@Component({
  imports: [DsyPresetInputMask, DsyInputMaskValue, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <input
      dsyInputMask="date-iso"
      dsyInputMaskValue="raw"
      [ngModelOptions]="options"
      [(ngModel)]="day"
    />
  `,
})
class NgModelMaskValueHost {
  protected readonly options = { updateOn: 'blur' } as const;
  readonly day = signal('20260327');
}

function edit(
  element: HTMLInputElement | HTMLTextAreaElement,
  text: string,
  event: InputEventInit = {},
): void {
  element.value = text;
  element.setSelectionRange(text.length, text.length);
  element.dispatchEvent(
    new InputEvent('input', { bubbles: true, inputType: 'insertText', ...event }),
  );
}

describe('mask form values', () => {
  it('keeps formatted strings as the default and round-trips raw strings and typed numbers', async () => {
    const fixture = TestBed.createComponent(SignalMaskValueHost);
    await fixture.whenStable();
    const { fields, locale, model } = fixture.componentInstance;
    const host = fixture.nativeElement as HTMLElement;
    const formatted = host.querySelector<HTMLInputElement>('#formatted')!;
    const raw = host.querySelector<HTMLTextAreaElement>('#raw')!;
    const amount = host.querySelector<HTMLInputElement>('#amount')!;

    expect(formatted.value).toBe('AB-1234');
    expect(raw.value).toBe('CD-5678');
    expect(amount.value).toBe('1.234,5');

    edit(formatted, 'EF0012');
    edit(raw, 'GH0034');
    edit(amount, '2050,');
    await fixture.whenStable();
    expect(model().formatted).toBe('EF-0012');
    expect(model().raw).toBe('GH0034');
    expect(model().amount).toBe(2050);
    expect(amount.value).toBe('2.050,');

    fields.raw().value.set('JK0056');
    fields.amount().value.set(7654.25);
    await fixture.whenStable();
    expect(raw.value).toBe('JK-0056');
    expect(amount.value).toBe('7.654,25');

    locale.set('en-US');
    await fixture.whenStable();
    expect(amount.value).toBe('7,654.25');
    expect(model().amount).toBe(7654.25);
  });

  it('reports typed UTC dates and keeps incomplete or invalid text visible until reset', async () => {
    const fixture = TestBed.createComponent(SignalMaskValueHost);
    await fixture.whenStable();
    const { fields, model } = fixture.componentInstance;
    const date = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#date')!;
    expect(date.value).toBe('2024-02-29');

    edit(date, '20321006');
    await fixture.whenStable();
    expect(model().date?.toISOString()).toBe('2032-10-06T00:00:00.000Z');

    edit(date, '20260230');
    await fixture.whenStable();
    expect(model().date).toBeNull();
    expect(date.value).toBe('2026-02-30');

    edit(date, '202602');
    date.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(date.value).toBe('2026-02');
    expect(model().date).toBeNull();
    expect(fields.date().touched()).toBe(true);

    fields.date().reset(null);
    await fixture.whenStable();
    expect(model().date).toBeNull();
    expect(date.value).toBe('');
    expect(fields.date().touched()).toBe(false);
  });

  it('continues updating raw form text while the mask is temporarily unset', async () => {
    const fixture = TestBed.createComponent(SignalMaskValueHost);
    await fixture.whenStable();
    const { codeMask, model, rawMask } = fixture.componentInstance;
    const raw = (fixture.nativeElement as HTMLElement).querySelector<HTMLTextAreaElement>('#raw')!;

    rawMask.set(null);
    await fixture.whenStable();
    expect(raw.value).toBe('CD5678');
    edit(raw, 'EF9012');
    await fixture.whenStable();
    expect(model().raw).toBe('EF9012');

    rawMask.set(codeMask);
    await fixture.whenStable();
    expect(raw.value).toBe('EF-9012');
    expect(model().raw).toBe('EF9012');
  });

  it('commits composed typed input once and honors Reactive Forms state and writes', async () => {
    const fixture = TestBed.createComponent(ReactiveMaskValueHost);
    await fixture.whenStable();
    const { amount } = fixture.componentInstance;
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    const changes: (number | null)[] = [];
    amount.valueChanges.subscribe((value) => changes.push(value));
    expect(input.value).toBe('1,200.5');

    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    edit(input, '2500.75', { inputType: 'insertCompositionText', isComposing: true });
    expect(input.value).toBe('2500.75');
    expect(amount.value).toBe(1200.5);

    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    await vi.waitFor(() => expect(changes).toEqual([2500.75]));
    expect(input.value).toBe('2,500.75');
    edit(input, '2,500.75', { inputType: 'insertCompositionText' });
    expect(changes).toEqual([2500.75]);

    input.dispatchEvent(new FocusEvent('blur'));
    expect(amount.touched).toBe(true);
    amount.disable({ emitEvent: false });
    expect(input.disabled).toBe(true);
    edit(input, '9999');
    expect(amount.value).toBe(2500.75);
    expect(changes).toEqual([2500.75]);

    amount.reset(null);
    await fixture.whenStable();
    expect(input.value).toBe('');
    expect(changes).toEqual([2500.75, null]);
  });

  it('formats legacy presets and emits raw ngModel edits on blur', async () => {
    const fixture = TestBed.createComponent(NgModelMaskValueHost);
    await fixture.whenStable();
    const { day } = fixture.componentInstance;
    const input = (fixture.nativeElement as HTMLElement).querySelector('input')!;
    expect(input.value).toBe('2026-03-27');

    edit(input, '20310418');
    await fixture.whenStable();
    expect(input.value).toBe('2031-04-18');
    expect(day()).toBe('20260327');

    input.dispatchEvent(new FocusEvent('blur'));
    await fixture.whenStable();
    expect(day()).toBe('20310418');

    day.set('20321108');
    await fixture.whenStable();
    expect(input.value).toBe('2032-11-08');
  });
});
