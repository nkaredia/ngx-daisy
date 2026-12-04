import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, required } from '@angular/forms/signals';
import { DsyError, DsyFormField, DsyHint } from '@ngx-daisy/cdk/form-field';
import {
  DsySearchableSelect,
  type DsySearchableSelectOption,
} from '@ngx-daisy/cdk/searchable-select';

const workspaces: readonly DsySearchableSelectOption[] = [
  { value: 'north', label: 'North studio' },
  { value: 'east', label: 'East studio', disabled: true },
  { value: 'south', label: 'South studio' },
  { value: 'annex', label: 'North studio' },
  { value: 'lab', label: 'Research lab' },
];

@Component({
  imports: [DsySearchableSelect],
  template: `
    <form>
      <dsy-searchable-select
        name="workspace"
        aria-label="Workspace"
        emptyText="No matching workspaces"
        [options]="options"
        [value]="value()"
        [disabled]="disabled()"
        [readonly]="readOnly()"
        [hidden]="hidden()"
        (valueChange)="commit($event)"
        (optionSelected)="selections.push($event)"
      />
      <button type="button">Next</button>
    </form>
  `,
})
class SearchableSelectHost {
  readonly options = workspaces;
  readonly value = signal<string | null>(null);
  readonly disabled = signal(false);
  readonly readOnly = signal(false);
  readonly hidden = signal(false);
  readonly changes: (string | null)[] = [];
  readonly selections: string[] = [];

  protected commit(value: string | null): void {
    this.changes.push(value);
    this.value.set(value);
  }
}

@Component({
  imports: [DsySearchableSelect, DsyFormField, DsyError, DsyHint, FormField],
  template: `
    <dsy-form-field label="Workspace">
      <dsy-searchable-select id="workspace" [options]="options()" [formField]="fields.workspace" />
      <dsy-hint id="workspace-hint">Choose the workspace used for this project.</dsy-hint>
      <dsy-error id="workspace-error">Choose a workspace.</dsy-error>
    </dsy-form-field>
    <button type="button">Next</button>
  `,
})
class SignalFormHost {
  readonly options = signal<readonly DsySearchableSelectOption[]>(workspaces);
  readonly model = signal<{ workspace: string | null }>({ workspace: 'north' });
  readonly fields = form(this.model, (path) => required(path.workspace));
}

async function renderSearchableSelect(value: string | null = null) {
  const fixture = TestBed.createComponent(SearchableSelectHost);
  const host = fixture.componentInstance;
  host.value.set(value);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const input = root.querySelector<HTMLInputElement>('input[role="combobox"]')!;
  const next = root.querySelector<HTMLButtonElement>('button')!;
  return { fixture, host, root, input, next };
}

function optionsOf(input: HTMLInputElement): HTMLElement[] {
  const listbox = document.getElementById(input.getAttribute('aria-controls') ?? '');
  return Array.from(listbox?.querySelectorAll<HTMLElement>('[role="option"]') ?? []);
}

function type(input: HTMLInputElement, draft: string): void {
  input.value = draft;
  input.dispatchEvent(new InputEvent('input', { inputType: 'insertText', bubbles: true }));
}

function press(input: HTMLInputElement, key: string): void {
  input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('DsySearchableSelect', () => {
  it('filters case-insensitively by label, skips disabled options, and commits one ID on Enter', async () => {
    const { fixture, host, input } = await renderSearchableSelect();
    input.focus();
    await fixture.whenStable();
    expect(optionsOf(input)).toHaveLength(workspaces.length);

    type(input, 'sTuDiO');
    await fixture.whenStable();
    const options = optionsOf(input);
    expect(options.map((option) => option.textContent.trim())).toEqual([
      'North studio',
      'East studio',
      'South studio',
      'North studio',
    ]);
    expect(options[1].getAttribute('aria-disabled')).toBe('true');
    expect(host.value()).toBeNull();
    expect(host.changes).toEqual([]);

    press(input, 'ArrowDown');
    await fixture.whenStable();
    expect(input.getAttribute('aria-activedescendant')).toBe(options[2].id);
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe('sTuDiO');

    press(input, 'Enter');
    await fixture.whenStable();
    expect(host.value()).toBe('south');
    expect(host.changes).toEqual(['south']);
    expect(host.selections).toEqual(['south']);
    expect(input.value).toBe('South studio');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(input);
  });

  it('keeps duplicate labels distinct and only accepts enabled pointer choices', async () => {
    const { fixture, host, input } = await renderSearchableSelect('north');
    expect(input.value).toBe('North studio');
    input.focus();
    await fixture.whenStable();
    const options = optionsOf(input);
    expect(options[0].getAttribute('aria-selected')).toBe('true');
    expect(options[3].getAttribute('aria-selected')).toBe('false');

    options[1].click();
    await fixture.whenStable();
    expect(host.value()).toBe('north');
    expect(host.changes).toEqual([]);
    expect(host.selections).toEqual([]);

    options[3].click();
    await fixture.whenStable();
    expect(host.value()).toBe('annex');
    expect(input.value).toBe('North studio');
    expect(host.changes).toEqual(['annex']);
    expect(host.selections).toEqual(['annex']);
    expect(optionsOf(input)).toEqual([]);
    expect(document.activeElement).toBe(input);
  });

  it('closes on explicit reselection of the current ID without emitting a duplicate change', async () => {
    const { fixture, host, input } = await renderSearchableSelect('south');
    input.focus();
    await fixture.whenStable();
    const selected = optionsOf(input).find(
      (option) => option.getAttribute('aria-selected') === 'true',
    );
    expect(input.getAttribute('aria-activedescendant')).toBe(selected?.id);

    press(input, 'Enter');
    await fixture.whenStable();
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.value).toBe('South studio');
    expect(host.value()).toBe('south');
    expect(host.selections).toEqual(['south']);
    expect(host.changes).toEqual([]);
  });

  it('restores the committed label on dismissal even when no options match', async () => {
    const { fixture, host, root, input, next } = await renderSearchableSelect('north');
    input.focus();
    await fixture.whenStable();

    type(input, 'South');
    await fixture.whenStable();
    expect(optionsOf(input)).toHaveLength(1);
    press(input, 'Escape');
    await fixture.whenStable();
    expect(input.value).toBe('North studio');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(input);

    type(input, 'Unlisted workspace');
    type(input, 'Another unlisted workspace');
    await fixture.whenStable();
    expect(optionsOf(input)).toEqual([]);
    expect(root.querySelector('[role="status"]')?.textContent.trim()).toBe(
      'No matching workspaces',
    );
    press(input, 'Escape');
    await fixture.whenStable();
    expect(input.value).toBe('North studio');
    expect(root.querySelector('[role="status"]')?.textContent.trim()).toBe('');

    type(input, 'South');
    await fixture.whenStable();
    next.click();
    await fixture.whenStable();
    expect(input.value).toBe('North studio');
    expect(input.getAttribute('aria-expanded')).toBe('false');

    type(input, 'Research');
    await fixture.whenStable();
    press(input, 'Tab');
    next.focus();
    await fixture.whenStable();
    expect(input.value).toBe('North studio');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(next);
    expect(host.changes).toEqual([]);
    expect(host.selections).toEqual([]);
  });

  it('discards the draft and rejects stale selection when unavailable', async () => {
    const { fixture, host, input } = await renderSearchableSelect('north');
    for (const unavailable of [host.disabled, host.readOnly, host.hidden]) {
      input.focus();
      type(input, 'South');
      await fixture.whenStable();
      expect(optionsOf(input)).toHaveLength(1);

      unavailable.set(true);
      await fixture.whenStable();
      expect(input.value).toBe('North studio');
      expect(input.getAttribute('aria-expanded')).toBe('false');

      type(input, 'Research');
      press(input, 'ArrowDown');
      press(input, 'Enter');
      await fixture.whenStable();
      expect(input.getAttribute('aria-expanded')).toBe('false');
      expect(host.value()).toBe('north');
      expect(host.changes).toEqual([]);
      expect(host.selections).toEqual([]);

      unavailable.set(false);
      await fixture.whenStable();
    }
  });

  it('serializes only the committed ID in a native form', async () => {
    const { fixture, host, root, input } = await renderSearchableSelect('north');
    const formElement = root.querySelector<HTMLFormElement>('form')!;
    input.focus();
    type(input, 'South');
    await fixture.whenStable();
    expect(new FormData(formElement).getAll('workspace')).toEqual(['north']);
    expect(input.value).toBe('South');

    optionsOf(input)[0].click();
    await fixture.whenStable();
    expect(new FormData(formElement).getAll('workspace')).toEqual(['south']);

    host.disabled.set(true);
    await fixture.whenStable();
    expect(new FormData(formElement).has('workspace')).toBe(false);
  });

  it('waits for IME composition before applying the draft filter', async () => {
    const { fixture, host, input } = await renderSearchableSelect('north');
    input.focus();
    await fixture.whenStable();
    input.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true }));
    input.value = 'Research';
    input.dispatchEvent(
      new InputEvent('input', {
        bubbles: true,
        inputType: 'insertCompositionText',
        isComposing: true,
      }),
    );
    await fixture.whenStable();
    expect(input.value).toBe('Research');
    expect(optionsOf(input)).not.toHaveLength(1);
    expect(host.value()).toBe('north');

    input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true }));
    await fixture.whenStable();
    expect(optionsOf(input).map((option) => option.textContent.trim())).toEqual(['Research lab']);
    expect(host.changes).toEqual([]);
  });

  it('binds the ID to Signal Forms and resolves labels on external writes, option loading, and reset', async () => {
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

    input.focus();
    type(input, 'South');
    await fixture.whenStable();
    expect(host.model().workspace).toBe('north');
    optionsOf(input)[0].click();
    await fixture.whenStable();
    expect(host.model().workspace).toBe('south');
    expect(input.value).toBe('South studio');

    type(input, 'Studio');
    await fixture.whenStable();
    host.model.set({ workspace: 'loaded-later' });
    await fixture.whenStable();
    expect(input.value).toBe('');
    expect(host.model().workspace).toBe('loaded-later');
    host.options.set([...workspaces, { value: 'loaded-later', label: 'Remote workspace' }]);
    await fixture.whenStable();
    expect(input.value).toBe('Remote workspace');

    host.fields.workspace().reset(null);
    await fixture.whenStable();
    expect(host.model().workspace).toBeNull();
    expect(input.value).toBe('');
    expect(host.fields.workspace().touched()).toBe(false);
    type(input, 'Uncommitted text');
    await fixture.whenStable();
    next.focus();
    await fixture.whenStable();
    expect(host.model().workspace).toBeNull();
    expect(input.value).toBe('');
    expect(host.fields.workspace().touched()).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')?.split(' ')).toContain('workspace-error');
  });
});
