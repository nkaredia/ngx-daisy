import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, FormRoot, form } from '@angular/forms/signals';
import { DsyDatepicker, DsyDateRangePicker, type DsyDateRange } from '@ngx-daisy/cdk/datepicker';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import { DsyModal } from '@ngx-daisy/cdk/modal';

@Component({
  imports: [DsyDatepicker],
  template: `
    <dsy-datepicker
      id="date"
      aria-label="Appointment date"
      [minDate]="minDate()"
      [maxDate]="maxDate()"
      [startAt]="startAt()"
      [dateFilter]="dateFilter"
      [disabled]="disabled()"
      [readonly]="readOnly()"
      [hidden]="hidden()"
      [value]="value()"
      (valueChange)="changed($event)"
    />
  `,
})
class DatepickerHost {
  readonly value = signal<string | null>('2024-02-26');
  readonly minDate = signal<string | undefined>('2024-02-26');
  readonly maxDate = signal<string | undefined>('2024-03-01');
  readonly startAt = signal<string | undefined>(undefined);
  readonly unavailableDate = signal('2024-02-28');
  readonly disabled = signal(false);
  readonly readOnly = signal(false);
  readonly hidden = signal(false);
  readonly picker = viewChild.required(DsyDatepicker);
  readonly dateFilter = (date: string) => date !== this.unavailableDate();
  readonly changes: (string | null)[] = [];

  protected changed(value: string | null): void {
    this.changes.push(value);
    this.value.set(value);
  }
}

@Component({
  imports: [DsyDatepicker, DsyModal],
  template: `
    <button type="button" (click)="modal.open()">Edit appointment</button>
    <dsy-modal #modal aria-label="Appointment">
      <dsy-datepicker value="2024-02-29" />
    </dsy-modal>
  `,
})
class DatepickerModalHost {}

@Component({
  imports: [DsyDatepicker, DsyError, DsyFormField, DsyHint, FormField, FormRoot],
  template: `
    <form [formRoot]="fields">
      <dsy-form-field label="Appointment date">
        <dsy-datepicker
          id="date"
          minDate="2024-02-26"
          maxDate="2024-03-01"
          [formField]="fields.date"
        />
        <dsy-hint id="date-hint">Use YYYY-MM-DD.</dsy-hint>
        <dsy-error id="date-error">Enter a valid date.</dsy-error>
      </dsy-form-field>
      <button type="submit">Save</button>
    </form>
  `,
})
class SignalFormHost {
  readonly model = signal<{ date: string | null }>({ date: '2024-02-29' });
  readonly submitted: (string | null)[] = [];
  readonly fields = form(this.model, {
    submission: {
      action: async () => {
        this.submitted.push(this.model().date);
      },
    },
  });
}

@Component({
  imports: [DsyDatepicker, ReactiveFormsModule],
  template: `<dsy-datepicker [formControl]="date" />`,
})
class ReactiveFormHost {
  readonly date = new FormControl<string | null>('2024-02-29');
}

@Component({
  imports: [DsyDateRangePicker, DsyFormField, FormField],
  template: `
    <dsy-form-field label="Travel dates">
      <dsy-date-range-picker
        id="trip"
        [formField]="fields.trip"
        minDate="2024-02-01"
        maxDate="2024-04-30"
        startAt="2024-02-01"
        startView="multi-year"
        [dateFilter]="available"
        (yearSelected)="years.push($event)"
        (monthSelected)="months.push($event)"
      />
    </dsy-form-field>
  `,
})
class RangeFormHost {
  readonly model = signal<{ trip: DsyDateRange | null }>({ trip: null });
  readonly fields = form(this.model);
  readonly available = (date: string) => date !== '2024-02-28';
  readonly months: string[] = [];
  readonly years: string[] = [];
}

async function renderRangePicker() {
  const fixture = TestBed.createComponent(RangeFormHost);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const inputs = Array.from(root.querySelectorAll<HTMLInputElement>('input'));
  const trigger = root.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')!;
  const overlay = TestBed.inject(OverlayContainer).getContainerElement();
  return { fixture, host: fixture.componentInstance, inputs, trigger, overlay };
}

async function renderDatepicker() {
  const fixture = TestBed.createComponent(DatepickerHost);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const input = root.querySelector<HTMLInputElement>('dsy-datepicker input')!;
  const trigger = root.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')!;
  const overlay = TestBed.inject(OverlayContainer).getContainerElement();
  return { fixture, host: fixture.componentInstance, input, trigger, overlay };
}

function enterDate(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function pressEscape(): void {
  document.activeElement!.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
  );
}

describe('DsyDatepicker', () => {
  it('shares one date value between typing, the popup calendar, and clearing', async () => {
    const { fixture, host, input, trigger, overlay } = await renderDatepicker();

    enterDate(input, '2024-02-29');
    await fixture.whenStable();
    expect(host.changes).toEqual(['2024-02-29']);

    trigger.focus();
    trigger.click();
    await fixture.whenStable();
    const dialog = overlay.querySelector('[role="dialog"]')!;
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(dialog.id);
    expect(trigger.getAttribute('aria-label')).toContain('2024');
    expect(dialog.querySelector('[data-date="2024-02-29"]')?.getAttribute('data-selected')).toBe(
      'true',
    );
    expect(document.activeElement?.getAttribute('data-date')).toBe('2024-02-29');

    dialog.querySelector<HTMLButtonElement>('[data-date="2024-03-01"]')!.click();
    await fixture.whenStable();
    expect(host.changes).toEqual(['2024-02-29', '2024-03-01']);
    expect(input.value).toBe('2024-03-01');
    expect(overlay.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);

    enterDate(input, '2024-03-32');
    trigger.click();
    await fixture.whenStable();
    overlay.querySelector<HTMLButtonElement>('[data-date="2024-03-01"]')!.click();
    await fixture.whenStable();
    expect(overlay.querySelector('[role="dialog"]')).toBeNull();
    expect(input.value).toBe('2024-03-01');
    expect(host.changes).toEqual(['2024-02-29', '2024-03-01']);

    enterDate(input, '');
    await fixture.whenStable();
    expect(host.changes).toEqual(['2024-02-29', '2024-03-01', null]);
    expect(trigger.getAttribute('aria-label')).toBe('Open calendar');
  });

  it('retains invalid drafts and applies the same bounds and filter to typing and picking', async () => {
    const { fixture, host, input, trigger, overlay } = await renderDatepicker();

    for (const draft of ['2024-2-29', '2024-02-30', '2024-02-23', '2024-02-28', '2024-03-04']) {
      enterDate(input, draft);
      await fixture.whenStable();
      expect(input.value).toBe(draft);
      expect(host.value()).toBe('2024-02-26');
    }
    expect(host.changes).toEqual([]);

    trigger.click();
    await fixture.whenStable();
    expect(overlay.querySelector<HTMLButtonElement>('[data-date="2024-02-25"]')?.disabled).toBe(
      true,
    );
    expect(overlay.querySelector<HTMLButtonElement>('[data-date="2024-02-28"]')?.disabled).toBe(
      true,
    );
    expect(overlay.querySelector<HTMLButtonElement>('[data-date="2024-03-02"]')?.disabled).toBe(
      true,
    );
    expect(overlay.querySelector<HTMLButtonElement>('[data-date="2024-02-29"]')?.disabled).toBe(
      false,
    );
  });

  it('opens and focuses selected dates at both four-digit-year boundaries', async () => {
    const { fixture, host, input, trigger, overlay } = await renderDatepicker();
    host.minDate.set(undefined);
    host.maxDate.set(undefined);
    await fixture.whenStable();

    for (const { date, previousDisabled, nextDisabled } of [
      { date: '0000-01-01', previousDisabled: true, nextDisabled: false },
      { date: '9999-12-31', previousDisabled: false, nextDisabled: true },
    ]) {
      enterDate(input, date);
      await fixture.whenStable();
      trigger.click();
      await fixture.whenStable();

      const selected = overlay.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)!;
      expect(selected.getAttribute('data-selected')).toBe('true');
      expect(document.activeElement).toBe(selected);
      expect(
        overlay.querySelector<HTMLButtonElement>('[aria-label="Previous month"]')?.disabled,
      ).toBe(previousDisabled);
      expect(overlay.querySelector<HTMLButtonElement>('[aria-label="Next month"]')?.disabled).toBe(
        nextDisabled,
      );

      host.picker().close();
      await fixture.whenStable();
    }
  });

  it('keeps the requested month when the start date is unavailable', async () => {
    const { fixture, host, trigger, overlay } = await renderDatepicker();
    host.value.set(null);
    host.minDate.set(undefined);
    host.maxDate.set(undefined);
    host.startAt.set('2024-05-01');
    host.unavailableDate.set('2024-05-01');
    await fixture.whenStable();

    trigger.click();
    await fixture.whenStable();

    const dialog = overlay.querySelector('[role="dialog"]')!;
    expect(dialog.textContent).toContain('May 2024');
    expect(dialog.querySelector<HTMLButtonElement>('[data-date="2024-05-01"]')?.disabled).toBe(
      true,
    );
    expect(document.activeElement?.getAttribute('data-date')).toBe('2024-05-02');
  });

  it('restores trigger focus after Escape and guards unavailable controls', async () => {
    const { fixture, host, input, trigger, overlay } = await renderDatepicker();
    trigger.focus();
    trigger.click();
    await fixture.whenStable();
    pressEscape();
    await fixture.whenStable();
    expect(overlay.querySelector('[role="dialog"]')).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);

    input.focus();
    input.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowDown',
        altKey: true,
        bubbles: true,
        cancelable: true,
      }),
    );
    await fixture.whenStable();
    expect(overlay.querySelector('[role="dialog"]')).not.toBeNull();
    pressEscape();
    await fixture.whenStable();
    expect(document.activeElement).toBe(input);

    for (const unavailable of [host.disabled, host.readOnly, host.hidden]) {
      unavailable.set(true);
      await fixture.whenStable();
      host.picker().open();
      enterDate(input, '2024-02-29');
      await fixture.whenStable();
      expect(overlay.querySelector('[role="dialog"]')).toBeNull();
      expect(host.changes).toEqual([]);
      unavailable.set(false);
      await fixture.whenStable();
    }
  });

  it('dismisses only the top dialog and restores focus at each level', async () => {
    const fixture = TestBed.createComponent(DatepickerModalHost);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const overlay = TestBed.inject(OverlayContainer).getContainerElement();
    const opener = root.querySelector<HTMLButtonElement>('button')!;
    opener.focus();
    opener.click();
    await fixture.whenStable();

    const modal = root.querySelector('[role="dialog"]')!;
    const trigger = modal.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')!;
    trigger.focus();
    trigger.click();
    await fixture.whenStable();
    const calendar = overlay.querySelector('[role="dialog"]')!;
    expect(calendar.contains(document.activeElement)).toBe(true);

    pressEscape();
    await fixture.whenStable();
    expect(overlay.querySelector('[role="dialog"]')).toBeNull();
    expect(root.querySelector('[role="dialog"]')).toBe(modal);
    expect(document.activeElement).toBe(trigger);

    pressEscape();
    await fixture.whenStable();
    expect(root.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('reports typed parse errors through Signal Forms and prevents submitting a stale date', async () => {
    const fixture = TestBed.createComponent(SignalFormHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector<HTMLInputElement>('dsy-datepicker input')!;
    const formElement = root.querySelector('form')!;
    const submit = () =>
      formElement.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    const labelId = input.getAttribute('aria-labelledby')!;
    expect(document.getElementById(labelId)?.textContent?.trim()).toBe('Appointment date');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('date-hint');

    input.focus();
    enterDate(input, '2024-02-30');
    root.querySelector<HTMLButtonElement>('button[type="submit"]')!.focus();
    await fixture.whenStable();
    expect(host.model().date).toBe('2024-02-29');
    expect(host.fields.date().invalid()).toBe(true);
    expect(
      host.fields
        .date()
        .errors()
        .map((error) => error.kind),
    ).toContain('datepickerParse');
    expect(host.fields.date().touched()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('date-error');

    submit();
    await fixture.whenStable();
    expect(host.submitted).toEqual([]);

    host.fields.date().reset('2024-02-29');
    await fixture.whenStable();
    expect(input.value).toBe('2024-02-29');
    expect(host.fields.date().invalid()).toBe(false);

    enterDate(input, '2024-02-25');
    await fixture.whenStable();
    expect(
      host.fields
        .date()
        .errors()
        .map((error) => error.kind),
    ).toContain('datepickerMin');
    enterDate(input, '2024-03-02');
    await fixture.whenStable();
    expect(
      host.fields
        .date()
        .errors()
        .map((error) => error.kind),
    ).toContain('datepickerMax');

    enterDate(input, '2024-03-01');
    await fixture.whenStable();
    expect(host.fields.date().invalid()).toBe(false);
    submit();
    await fixture.whenStable();
    expect(host.submitted).toEqual(['2024-03-01']);
  });

  it('validates and resets typed drafts through Reactive Forms', async () => {
    const fixture = TestBed.createComponent(ReactiveFormHost);
    await fixture.whenStable();
    const date = fixture.componentInstance.date;
    const input = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('input')!;

    enterDate(input, '2024-02-30');
    await fixture.whenStable();
    expect(date.value).toBe('2024-02-29');
    expect(date.hasError('datepickerParse')).toBe(true);

    date.reset('2024-02-29');
    await fixture.whenStable();
    expect(input.value).toBe('2024-02-29');
    expect(date.valid).toBe(true);

    enterDate(input, '2024-03-01');
    await fixture.whenStable();
    expect(date.value).toBe('2024-03-01');
  });
});

describe('DsyDateRangePicker', () => {
  it('keeps incomplete and invalid drafts out of the typed range value', async () => {
    const {
      fixture,
      host,
      inputs: [start, end],
    } = await renderRangePicker();
    expect(
      document.getElementById(end.getAttribute('aria-labelledby')!.split(' ')[1])?.textContent,
    ).toBe('End date');

    enterDate(start, '2024-02-28');
    await fixture.whenStable();
    expect(host.model().trip).toBeNull();
    expect(host.fields.trip().errors()[0]?.kind).toBe('datepickerRangeIncomplete');

    enterDate(end, '2024-03-02');
    await fixture.whenStable();
    expect(host.fields.trip().errors()[0]?.kind).toBe('datepickerFilter');

    enterDate(start, '2024-03-05');
    await fixture.whenStable();
    expect(host.fields.trip().errors()[0]?.kind).toBe('datepickerRangeOrder');

    enterDate(start, '2024-02-29');
    await fixture.whenStable();
    expect(host.model().trip).toEqual({ start: '2024-02-29', end: '2024-03-02' });
    expect(host.fields.trip().valid()).toBe(true);

    enterDate(end, '2024-05-01');
    await fixture.whenStable();
    expect(host.fields.trip().errors()[0]?.kind).toBe('datepickerMax');
    expect(host.model().trip).toEqual({ start: '2024-02-29', end: '2024-03-02' });

    enterDate(start, '');
    enterDate(end, '');
    await fixture.whenStable();
    expect(host.model().trip).toBeNull();
    expect(host.fields.trip().valid()).toBe(true);
  });

  it('navigates through year and month views before committing two days', async () => {
    const {
      fixture,
      host,
      inputs: [start, end],
      trigger,
      overlay,
    } = await renderRangePicker();
    const period = (date: string) =>
      overlay.querySelector<HTMLButtonElement>(`[data-period="${date}"]`)!;
    const day = (date: string) =>
      overlay.querySelector<HTMLButtonElement>(`[data-date="${date}"]`)!;

    trigger.focus();
    trigger.click();
    await fixture.whenStable();
    expect(document.activeElement).toBe(period('2024-01-01'));
    expect(period('2023-01-01').disabled).toBe(true);
    period('2024-01-01').click();
    await fixture.whenStable();
    expect(host.years).toEqual(['2024-01-01']);
    expect(document.activeElement).toBe(period('2024-02-01'));
    expect(period('2024-01-01').disabled).toBe(true);

    period('2024-02-01').click();
    await fixture.whenStable();
    expect(host.months).toEqual(['2024-02-01']);
    expect(host.model().trip).toBeNull();
    expect(day('2024-02-28').disabled).toBe(true);
    day('2024-02-29').click();
    await fixture.whenStable();
    expect(host.model().trip).toBeNull();
    expect(overlay.querySelector('[role="dialog"]')).not.toBeNull();

    day('2024-03-02').click();
    await fixture.whenStable();
    expect(host.model().trip).toEqual({ start: '2024-02-29', end: '2024-03-02' });
    expect(start.value).toBe('2024-02-29');
    expect(end.value).toBe('2024-03-02');
    expect(overlay.querySelector('[role="dialog"]')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });
});
