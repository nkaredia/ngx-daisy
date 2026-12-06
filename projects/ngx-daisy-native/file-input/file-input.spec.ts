import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, readonly } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyFileInput } from './file-input';
import { DSY_FILE_PICKER } from './file-picker';
import type { DsyNativeFile } from './file-picker.types';

vi.mock('@nativescript/core', () => ({
  Color: class {},
  ImageSource: class {},
  Utils: {},
  isIOS: false,
}));

const invoice: DsyNativeFile = {
  uri: 'file:///tmp/studio.pdf',
  name: 'studio.pdf',
  type: 'application/pdf',
  size: 1024,
};

@Component({
  imports: [DsyFileInput, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyFileInput
      [formField]="fields.attachment"
      accept="application/pdf,image/*"
      label="Receipt"
    ></StackLayout>
  `,
})
class Host {
  readonly values = signal<{ attachment: readonly DsyNativeFile[] | null; account: string }>({
    attachment: null,
    account: 'travel',
  });
  readonly locked = signal(false);
  readonly fields = form(this.values, (path) => readonly(path.attachment, this.locked));
}

function setup() {
  let settle!: (value: readonly DsyNativeFile[] | null) => void;
  const cancel = vi.fn();
  const picker = vi.fn(() => ({
    result: new Promise<readonly DsyNativeFile[] | null>((resolve) => (settle = resolve)),
    cancel,
  }));
  TestBed.configureTestingModule({ providers: [{ provide: DSY_FILE_PICKER, useValue: picker }] });
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const field = fixture.debugElement.query(By.directive(DsyFileInput));
  const control = field.componentInstance as DsyFileInput;
  const trigger = field.query(By.directive(DsyButton)).nativeElement;
  trigger.isLoaded = true;
  const selected = vi.fn();
  const touched = vi.fn();
  control.selectionChange.subscribe(selected);
  control.touch.subscribe(touched);
  return {
    fixture,
    field,
    control,
    picker,
    host: fixture.componentInstance,
    trigger,
    selected,
    touched,
    cancel,
    deliver: (value: readonly DsyNativeFile[] | null) => settle(value),
  };
}

it('opens one picker and commits one native file in single mode', async () => {
  const { fixture, control, picker, trigger, host, deliver, selected, touched } = setup();
  const result = control.open();
  await control.open();
  expect(picker).toHaveBeenCalledExactlyOnceWith(trigger, {
    accept: 'application/pdf,image/*',
    multiple: false,
  });
  deliver([invoice, { uri: 'content://provider/other', name: 'other.png' }]);
  await result;
  fixture.detectChanges();
  expect(host.values()).toEqual({ attachment: [invoice], account: 'travel' });
  expect(selected).toHaveBeenCalledExactlyOnceWith([invoice]);
  expect(touched).toHaveBeenCalledTimes(1);
  expect(host.fields.attachment().touched()).toBe(true);
});

it('keeps the current document when dismissed and clears only the form field on explicit reset', async () => {
  const { fixture, control, host, deliver, selected } = setup();
  host.values.set({ attachment: [invoice], account: 'travel' });
  fixture.detectChanges();
  const result = control.open();
  deliver(null);
  await result;
  expect(host.values().attachment).toEqual([invoice]);
  expect(selected).not.toHaveBeenCalled();
  expect(host.fields.attachment().touched()).toBe(false);
  control.clear();
  expect(host.values()).toEqual({ attachment: [], account: 'travel' });
  expect(selected).toHaveBeenCalledExactlyOnceWith([]);
});

it('discards late results after an unload, read-only change or replacement by the app', async () => {
  const { fixture, control, host, field, cancel, deliver, selected } = setup();
  const first = control.open();
  field.triggerEventHandler('unloaded', {});
  deliver([invoice]);
  await first;
  expect(cancel).toHaveBeenCalledTimes(1);

  const second = control.open();
  host.locked.set(true);
  fixture.detectChanges();
  deliver([invoice]);
  await second;
  expect(cancel).toHaveBeenCalledTimes(2);

  host.locked.set(false);
  fixture.detectChanges();
  const third = control.open();
  host.values.set({ attachment: [], account: 'travel' });
  fixture.detectChanges();
  deliver([invoice]);
  await third;
  expect(host.values().attachment).toEqual([]);
  expect(selected).not.toHaveBeenCalled();
});
