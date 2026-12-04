import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, FormField, minLength, readonly } from '@angular/forms/signals';
import { DsyChips } from '@ngx-daisy/cdk/badge';
import { DsyError, DsyFormField } from '@ngx-daisy/cdk/form-field';

@Component({
  imports: [DsyChips, DsyFormField, DsyError, FormField],
  template: `
    <dsy-form-field label="Project tags">
      <dsy-chips
        [formField]="fields.tags"
        [mode]="mode()"
        [options]="options"
        [multiple]="multiple()"
      />
      @if (fields.tags().getError('minLength')?.message; as error) {
        <dsy-error>{{ error }}</dsy-error>
      }
    </dsy-form-field>
    <button type="button" id="outside">Outside</button>
  `,
})
class ChipsHost {
  readonly data = signal({ tags: ['Design'] as readonly string[] });
  readonly locked = signal(false);
  readonly fields = form(this.data, (path) => {
    minLength(path.tags, 1, { message: 'Add at least one chip.' });
    readonly(path.tags, () => this.locked());
  });
  readonly mode = signal<'entry' | 'selection'>('entry');
  readonly multiple = signal(true);
  readonly options = [
    { value: 'Design', label: 'Design' },
    { value: 'QA', label: 'Quality assurance' },
    { value: 'Research', label: 'Research', disabled: true },
  ];
}

function enter(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function key(input: HTMLElement, key: string, isComposing = false): void {
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, isComposing }),
  );
}

describe('DsyChips', () => {
  it('uses the Badge family visual and commits addition, editing, and removal to Signal Forms', async () => {
    const fixture = TestBed.createComponent(ChipsHost);
    const host = fixture.componentInstance;
    const root: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    const input = root.querySelector('input')!;
    expect(root.querySelector('.dsy-chips-token')?.classList.contains('badge')).toBe(true);
    enter(input, '  QA  ');
    key(input, 'Enter', true);
    await fixture.whenStable();
    expect(host.data().tags).toEqual(['Design']);
    key(input, 'Enter');
    await fixture.whenStable();
    expect(host.data().tags).toEqual(['Design', 'QA']);

    root.querySelector<HTMLButtonElement>('[aria-label="Edit QA"]')!.click();
    await fixture.whenStable();
    expect(input.value).toBe('QA');
    expect(document.activeElement).toBe(input);
    enter(input, 'Design');
    key(input, 'Enter');
    await fixture.whenStable();
    expect(host.data().tags).toEqual(['Design', 'QA']);
    expect(root.querySelector('[role="status"]')?.textContent).toContain('already exists');
    enter(input, 'Testing');
    key(input, 'Enter');
    await fixture.whenStable();
    expect(host.data().tags).toEqual(['Design', 'Testing']);

    root.querySelector<HTMLButtonElement>('[aria-label="Edit Design"]')!.click();
    await fixture.whenStable();
    enter(input, 'Production');
    key(input, 'Escape');
    await fixture.whenStable();
    expect(input.value).toBe('');
    expect(host.data().tags).toEqual(['Design', 'Testing']);

    root.querySelector<HTMLButtonElement>('[aria-label="Remove Design"]')!.click();
    await fixture.whenStable();
    expect(host.data().tags).toEqual(['Testing']);
    expect(document.activeElement).toBe(input);
    root.querySelector<HTMLButtonElement>('[aria-label="Remove Testing"]')!.click();
    root.querySelector<HTMLButtonElement>('#outside')!.focus();
    await fixture.whenStable();
    expect(host.data().tags).toEqual([]);
    expect(host.fields.tags().touched()).toBe(true);
    expect(input.getAttribute('aria-describedby')).toContain(root.querySelector('dsy-error')!.id);
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });

  it('uses native checkboxes or radios for selection and respects disabled and readonly options', async () => {
    const fixture = TestBed.createComponent(ChipsHost);
    const host = fixture.componentInstance;
    const root: HTMLElement = fixture.nativeElement;
    host.mode.set('selection');
    await fixture.whenStable();
    const options = () => [...root.querySelectorAll<HTMLInputElement>('fieldset input')];
    const [, quality, research] = options();
    expect(quality.type).toBe('checkbox');
    expect(research.disabled).toBe(true);
    quality.click();
    await fixture.whenStable();
    expect(host.data().tags).toEqual(['Design', 'QA']);

    host.multiple.set(false);
    await fixture.whenStable();
    expect(options().map((input) => [input.type, input.checked])).toEqual([
      ['radio', true],
      ['radio', false],
      ['radio', false],
    ]);
    options()[1].click();
    await fixture.whenStable();
    expect(host.data().tags).toEqual(['QA']);

    host.locked.set(true);
    await fixture.whenStable();
    options()[0].click();
    await fixture.whenStable();
    expect(options().every((input) => input.disabled)).toBe(true);
    expect(host.data().tags).toEqual(['QA']);
  });
});
