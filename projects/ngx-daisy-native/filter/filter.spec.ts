import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormField, disabled, form, hidden, readonly } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyFilter, type DsyFilterOption } from './filter';

vi.mock('@nativescript/core', () => ({
  Color: class {},
  ImageSource: class {},
  Utils: {},
  isIOS: false,
}));

@Component({
  imports: [DsyFilter, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <FlexboxLayout
      dsyFilter
      label="Project status"
      optionClass="consumer-chip"
      [options]="options"
      [formField]="fields.status"
    ></FlexboxLayout>
  `,
})
class Host {
  readonly options: readonly DsyFilterOption[] = [
    { value: 'active', label: 'Active' },
    { value: 'review', label: 'In review' },
    { value: 'archived', label: 'Archived', disabled: true },
  ];
  readonly values = signal<{ status: string | null; query: string }>({
    status: null,
    query: 'billing',
  });
  readonly locked = signal(false);
  readonly viewing = signal(false);
  readonly concealed = signal(false);
  readonly fields = form(this.values, (path) => {
    disabled(path.status, () => this.locked());
    readonly(path.status, () => this.viewing());
    hidden(path.status, () => this.concealed());
  });
}

function create() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const control = fixture.debugElement.query(By.directive(DsyFilter))
    .componentInstance as DsyFilter;
  const touched = vi.fn();
  const valueChange = vi.fn();
  control.touch.subscribe(touched);
  control.value.subscribe(valueChange);
  const buttons = () => fixture.debugElement.queryAll(By.directive(DsyButton));
  const labels = () => buttons().map((button) => button.nativeElement.accessibilityLabel);
  return {
    fixture,
    host: fixture.componentInstance,
    control,
    touched,
    valueChange,
    buttons,
    labels,
  };
}

describe('Native Filter', () => {
  it('forwards focus to the first enabled chip and then to the retained selection', () => {
    const { fixture, control, buttons } = create();
    const [active, review] = buttons();
    const focusActive = vi.spyOn(active.nativeElement, 'focus');
    const focusReview = vi.spyOn(review.nativeElement, 'focus');
    control.focus();
    expect(focusActive).toHaveBeenCalledOnce();

    review.triggerEventHandler('tap', {});
    fixture.detectChanges();
    control.focus();
    expect(focusReview).toHaveBeenCalledOnce();
  });

  it('commits selection and clear once when duplicate or stale native taps arrive', () => {
    const { fixture, host, touched, valueChange, buttons, labels } = create();
    expect(labels()).toEqual([
      'Project status, Active',
      'Project status, In review',
      'Project status, Archived',
    ]);
    const [active, review, archived] = buttons();
    expect(active.nativeElement.classList.contains('consumer-chip')).toBe(true);
    archived.triggerEventHandler('tap', {});
    expect(valueChange).not.toHaveBeenCalled();

    review.triggerEventHandler('tap', {});
    review.triggerEventHandler('tap', {});
    active.triggerEventHandler('tap', {});
    fixture.detectChanges();
    expect(host.values()).toEqual({ status: 'review', query: 'billing' });
    expect(host.fields.status().touched()).toBe(true);
    expect(valueChange.mock.calls).toEqual([['review']]);
    expect(touched).toHaveBeenCalledTimes(1);
    expect(labels()).toEqual(['Project status, In review', 'Clear filter']);
    expect(buttons()[0].nativeElement.accessibilityState).toBe('selected');

    const [, clear] = buttons();
    clear.triggerEventHandler('tap', {});
    clear.triggerEventHandler('tap', {});
    fixture.detectChanges();
    expect(host.values()).toEqual({ status: null, query: 'billing' });
    expect(valueChange.mock.calls).toEqual([['review'], [null]]);
    expect(touched).toHaveBeenCalledTimes(2);
    expect(labels()).toEqual([
      'Project status, Active',
      'Project status, In review',
      'Project status, Archived',
    ]);
  });

  it('preserves a missing external option until the user clears it', () => {
    const { fixture, host, touched, buttons, labels } = create();
    host.values.update((value) => ({ ...value, status: 'retired' }));
    fixture.detectChanges();
    expect(host.values().status).toBe('retired');
    expect(labels()).toEqual([
      'Project status, Active',
      'Project status, In review',
      'Project status, Archived',
      'Clear filter',
    ]);
    expect(touched).not.toHaveBeenCalled();
    buttons().at(-1)?.triggerEventHandler('tap', {});
    fixture.detectChanges();
    expect(host.values().status).toBe(null);
  });

  for (const state of ['locked', 'viewing', 'concealed'] as const) {
    it(`blocks native actions while ${state}`, () => {
      const { fixture, host, control, touched, buttons } = create();
      host.values.update((value) => ({ ...value, status: 'review' }));
      host[state].set(true);
      fixture.detectChanges();
      expect(buttons().every((button) => !button.nativeElement.isEnabled)).toBe(true);
      buttons()[1].triggerEventHandler('tap', {});
      control.clear();
      fixture.detectChanges();
      expect(host.values().status).toBe('review');
      expect(touched).not.toHaveBeenCalled();
    });
  }
});
