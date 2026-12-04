import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import {
  DsyAutocomplete,
  DsyAutocompleteOptionTemplate,
  type DsyAutocompleteOption,
} from '@ngx-daisy/cdk/autocomplete';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';

const workspaces: readonly DsyAutocompleteOption[] = [
  { value: 'North studio' },
  { value: 'East studio', disabled: true },
  { value: 'South studio' },
  { value: 'Research lab' },
];

@Component({
  imports: [DsyAutocomplete],
  template: `
    <dsy-autocomplete
      aria-label="Workspace"
      emptyText="No matching workspaces"
      panelClass="workspace-popup"
      [options]="options"
      [minQueryLength]="minLength()"
      [disabled]="disabled()"
      [readonly]="readOnly()"
      [hidden]="hidden()"
      [value]="value()"
      (valueChange)="change($event)"
      (optionSelected)="selections.push($event)"
    />
    <button type="button">Next</button>
  `,
})
class AutocompleteHost {
  readonly options = workspaces;
  readonly value = signal<string | null>(null);
  readonly minLength = signal(1);
  readonly disabled = signal(false);
  readonly readOnly = signal(false);
  readonly hidden = signal(false);
  readonly changes: (string | null)[] = [];
  readonly selections: string[] = [];

  protected change(value: string | null): void {
    this.changes.push(value);
    this.value.set(value);
  }
}

@Component({
  imports: [DsyAutocomplete, DsyAutocompleteOptionTemplate],
  template: `
    <dsy-autocomplete
      aria-label="Workspace"
      [options]="options"
      [(value)]="value"
      (optionSelected)="selections.push($event)"
    >
      <ng-template dsyAutocompleteOption let-option let-active="active">
        <span class="custom-option" [attr.data-active]="active">
          <span class="custom-option-name">{{ option.value }}</span>
          <small>{{ option.disabled ? 'Unavailable' : 'Available' }}</small>
        </span>
      </ng-template>
    </dsy-autocomplete>
  `,
})
class AutocompleteTemplateHost {
  readonly options = workspaces;
  readonly value = signal<string | null>(null);
  readonly selections: string[] = [];
}

@Component({
  imports: [DsyAutocomplete, DsyFormField, DsyHint, DsyError, FormField],
  template: `
    <dsy-form-field label="Workspace">
      <dsy-autocomplete id="workspace" [options]="options" [formField]="fields.workspace" />
      <dsy-hint id="workspace-hint">Type or choose a workspace.</dsy-hint>
      <dsy-error id="workspace-error">Choose a workspace.</dsy-error>
    </dsy-form-field>
    <button type="button">Next</button>
  `,
})
class SignalFormHost {
  readonly options = workspaces;
  readonly model = signal<{ workspace: string | null }>({ workspace: 'North studio' });
  readonly fields = form(this.model, (path) => required(path.workspace));
}

@Component({
  imports: [DsyAutocomplete, FormField, DsyFormField],
  template: `
    <dsy-form-field label="Visit time">
      <dsy-autocomplete
        [formField]="fields.start"
        [mode]="mode()"
        [locale]="locale()"
        minTime="08:30"
        maxTime="10:00"
        [interval]="45"
        (optionSelected)="selections.push($event)"
      />
    </dsy-form-field>
    <button type="button">Next</button>
  `,
})
class TimeHost {
  readonly mode = signal<'time' | 'text'>('time');
  readonly locale = signal('en-US');
  readonly model = signal<{ start: string | null }>({ start: null });
  readonly fields = form(this.model);
  readonly selections: string[] = [];
}

async function renderAutocomplete() {
  const fixture = TestBed.createComponent(AutocompleteHost);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const input = root.querySelector<HTMLInputElement>('input[role="combobox"]')!;
  const next = root.querySelector<HTMLButtonElement>('button')!;
  input.focus();
  await fixture.whenStable();
  return { fixture, host: fixture.componentInstance, input, next };
}

function listbox(input: HTMLInputElement): HTMLElement | null {
  return document.getElementById(input.getAttribute('aria-controls') ?? '');
}

function enterText(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new InputEvent('input', { inputType: 'insertText', bubbles: true }));
}

function press(input: HTMLInputElement, key: string): void {
  input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('DsyAutocomplete', () => {
  it('picks localized time suggestions using the same autocomplete popup', async () => {
    const fixture = TestBed.createComponent(TimeHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const host = fixture.componentInstance;
    const input = root.querySelector<HTMLInputElement>('input[role="combobox"]')!;
    host.model.set({ start: '09:15' });
    await fixture.whenStable();
    input.focus();
    await fixture.whenStable();
    const suggestionText = () =>
      Array.from(listbox(input)?.querySelectorAll('[role="option"]') ?? [], (option) =>
        option.textContent.trim().replace(/\s+/g, ' '),
      );
    expect(suggestionText()).toEqual(['8:30 AM', '9:15 AM', '10:00 AM']);
    expect(input.getAttribute('aria-activedescendant')).toBe(
      listbox(input)?.querySelectorAll('[role="option"]')[1]?.id,
    );

    press(input, 'ArrowDown');
    await fixture.whenStable();
    press(input, 'Enter');
    await fixture.whenStable();
    expect(host.model().start).toBe('10:00');
    expect(host.selections).toEqual(['10:00']);
    expect(listbox(input)).toBeNull();

    host.locale.set('en-GB');
    await fixture.whenStable();
    expect(input.value).toBe('10:00');
    expect(host.model().start).toBe('10:00');
  });

  it('keeps the committed time when typing fails and clears time errors in text mode', async () => {
    const fixture = TestBed.createComponent(TimeHost);
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const host = fixture.componentInstance;
    const input = root.querySelector<HTMLInputElement>('input[role="combobox"]')!;
    input.focus();
    enterText(input, '9:07 AM');
    await fixture.whenStable();
    expect(host.model().start).toBe('09:07');

    enterText(input, '11:15 AM');
    root.querySelector('button')!.focus();
    await fixture.whenStable();
    expect(host.model().start).toBe('09:07');
    expect(
      host.fields
        .start()
        .errors()
        .map((error) => error.kind),
    ).toContain('timeMax');
    expect(root.querySelector('.dsy-autocomplete-time-error')?.textContent).toContain(
      'Enter a time',
    );

    host.mode.set('text');
    await fixture.whenStable();
    expect(host.fields.start().errors()).toEqual([]);
    expect(root.querySelector('.dsy-autocomplete-time-error')).toBeNull();
    input.focus();
    enterText(input, 'Flexible');
    await fixture.whenStable();
    expect(host.model().start).toBe('Flexible');
  });

  it('filters by text, skips disabled suggestions, and commits once with Enter', async () => {
    const { fixture, host, input } = await renderAutocomplete();
    expect(input.getAttribute('aria-expanded')).toBe('false');

    enterText(input, 'STU');
    await fixture.whenStable();
    expect(host.changes).toEqual(['STU']);
    expect(input.getAttribute('aria-expanded')).toBe('true');
    const popup = listbox(input)!;
    expect(popup.getAttribute('role')).toBe('listbox');
    expect(popup.closest('.workspace-popup')).not.toBeNull();
    const options = Array.from(popup.querySelectorAll<HTMLElement>('[role="option"]'));
    expect(options.map((option) => option.textContent.trim())).toEqual([
      'North studio',
      'East studio',
      'South studio',
    ]);
    expect(options[1].getAttribute('aria-disabled')).toBe('true');
    expect(input.getAttribute('aria-activedescendant')).toBe(options[0].id);

    press(input, 'ArrowDown');
    await fixture.whenStable();
    expect(input.getAttribute('aria-activedescendant')).toBe(options[2].id);
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('STU');

    press(input, 'Enter');
    await fixture.whenStable();
    expect(host.changes).toEqual(['STU', 'South studio']);
    expect(host.selections).toEqual(['South studio']);
    expect(input.value).toBe('South studio');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(popup.isConnected).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it('commits a clicked suggestion without accepting a disabled one', async () => {
    const { fixture, host, input } = await renderAutocomplete();
    enterText(input, 'studio');
    await fixture.whenStable();
    const options = listbox(input)!.querySelectorAll<HTMLElement>('[role="option"]');

    options[1].click();
    await fixture.whenStable();
    expect(host.changes).toEqual(['studio']);
    expect(host.selections).toEqual([]);
    expect(input.getAttribute('aria-expanded')).toBe('true');

    options[0].click();
    await fixture.whenStable();
    expect(host.changes).toEqual(['studio', 'North studio']);
    expect(host.selections).toEqual(['North studio']);
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(input);
  });

  it('renders an option template with live state and commits clicks on nested content', async () => {
    const fixture = TestBed.createComponent(AutocompleteTemplateHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const input = fixture.nativeElement.querySelector('input[role="combobox"]') as HTMLInputElement;
    input.focus();
    enterText(input, 'stu');
    await fixture.whenStable();

    const popup = listbox(input)!;
    const options = Array.from(popup.querySelectorAll<HTMLElement>('[role="option"]'));
    const templates = options.map((option) => option.querySelector<HTMLElement>('.custom-option')!);
    const names = templates.map((template) =>
      template.querySelector<HTMLElement>('.custom-option-name')!,
    );
    expect(names.map((name) => name.textContent.trim())).toEqual([
      'North studio',
      'East studio',
      'South studio',
    ]);
    expect(templates[1].querySelector('small')?.textContent.trim()).toBe('Unavailable');
    expect(options[1].getAttribute('aria-disabled')).toBe('true');
    expect(templates.map((template) => template.getAttribute('data-active'))).toEqual([
      'true',
      'false',
      'false',
    ]);

    names[1].click();
    await fixture.whenStable();
    expect(host.value()).toBe('stu');
    expect(host.selections).toEqual([]);

    press(input, 'ArrowDown');
    await fixture.whenStable();
    expect(templates.map((template) => template.getAttribute('data-active'))).toEqual([
      'false',
      'false',
      'true',
    ]);
    expect(input.getAttribute('aria-activedescendant')).toBe(options[2].id);

    names[2].click();
    await fixture.whenStable();
    expect(host.value()).toBe('South studio');
    expect(host.selections).toEqual(['South studio']);
    expect(popup.isConnected).toBe(false);
    expect(document.activeElement).toBe(input);
  });

  it('retains free text and dismisses suggestions on Escape, outside click, or focus leaving', async () => {
    const { fixture, host, input, next } = await renderAutocomplete();
    host.minLength.set(2);
    enterText(input, 's');
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');

    enterText(input, 'startup');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent.trim()).toBe(
      'No matching workspaces',
    );
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(host.value()).toBe('startup');
    expect(host.selections).toEqual([]);

    enterText(input, 'st');
    await fixture.whenStable();
    const popup = listbox(input)!;
    press(input, 'Escape');
    await fixture.whenStable();
    expect(popup.isConnected).toBe(false);
    expect(host.value()).toBe('st');
    expect(document.activeElement).toBe(input);

    enterText(input, 'Unlisted workspace');
    enterText(input, 'Unlisted workspace name');
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(listbox(input)).toBeNull();
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent.trim()).toBe(
      'No matching workspaces',
    );
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    expect(input.dispatchEvent(enter)).toBe(true);

    enterText(input, 'stu');
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    next.click();
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');

    enterText(input, 'stud');
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('true');
    next.focus();
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(next);
    expect(host.selections).toEqual([]);
  });

  it('shows all suggestions on focus when the minimum query length is zero', async () => {
    const { fixture, host, input, next } = await renderAutocomplete();
    next.focus();
    host.minLength.set(0);
    await fixture.whenStable();
    input.focus();
    await fixture.whenStable();
    expect(listbox(input)?.querySelectorAll('[role="option"]')).toHaveLength(workspaces.length);
    expect(host.changes).toEqual([]);
  });

  it('waits for IME composition to finish before filtering or writing the value', async () => {
    const { fixture, host, input } = await renderAutocomplete();
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = 'stu';
    input.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: 'insertCompositionText',
        isComposing: true,
      }),
    );
    await fixture.whenStable();
    expect(input.value).toBe('stu');
    expect(host.changes).toEqual([]);
    expect(input.getAttribute('aria-expanded')).toBe('false');

    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    await fixture.whenStable();
    expect(host.changes).toEqual(['stu']);
    expect(input.getAttribute('aria-expanded')).toBe('true');
  });

  it('closes the panel and rejects stale edits when unavailable', async () => {
    const { fixture, host, input } = await renderAutocomplete();
    for (const unavailable of [host.disabled, host.readOnly, host.hidden]) {
      input.focus();
      enterText(input, 'st');
      await fixture.whenStable();
      expect(input.getAttribute('aria-expanded')).toBe('true');

      unavailable.set(true);
      await fixture.whenStable();
      enterText(input, 'Research lab');
      press(input, 'ArrowDown');
      await fixture.whenStable();
      expect(input.getAttribute('aria-expanded')).toBe('false');
      expect(host.value()).toBe('st');
      expect(host.selections).toEqual([]);

      unavailable.set(false);
      await fixture.whenStable();
    }
  });

  it('connects labels, hints, required validation, external writes, and reset to Signal Forms', async () => {
    const fixture = TestBed.createComponent(SignalFormHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const root = fixture.nativeElement as HTMLElement;
    const input = root.querySelector<HTMLInputElement>('input[role="combobox"]')!;
    const next = root.querySelector<HTMLButtonElement>('button')!;
    const label = document.getElementById(input.getAttribute('aria-labelledby')!);
    expect(label?.textContent.trim()).toContain('Workspace');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('workspace-hint');
    expect(input.getAttribute('aria-required')).toBe('true');
    expect(input.value).toBe('North studio');

    host.model.set({ workspace: null });
    await fixture.whenStable();
    expect(input.value).toBe('');

    host.model.set({ workspace: 'Research lab' });
    await fixture.whenStable();
    expect(input.value).toBe('Research lab');
    expect(host.fields.workspace().touched()).toBe(false);

    input.focus();
    enterText(input, '');
    next.focus();
    await fixture.whenStable();
    expect(host.model().workspace).toBe('');
    expect(host.fields.workspace().touched()).toBe(true);
    expect(host.fields.workspace().invalid()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('workspace-error');

    host.fields.workspace().reset('North studio');
    await fixture.whenStable();
    expect(input.value).toBe('North studio');
    expect(host.fields.workspace().touched()).toBe(false);
    expect(host.fields.workspace().invalid()).toBe(false);
    expect(input.getAttribute('aria-invalid')).toBeNull();
  });
});
