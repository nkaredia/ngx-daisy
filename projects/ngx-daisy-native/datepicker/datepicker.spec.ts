import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, readonly } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { DsyDatepicker } from './datepicker';
import { DsyPopoverService, type DsyPopoverCloseReason } from '@ngx-daisy/native/popover';
import { Subject } from 'rxjs';

vi.mock('@nativescript/core', () => ({
  AbsoluteLayout: class {},
  Application: {},
  Color: class {},
  CSSType: () => () => {},
  GridLayout: class {},
  ImageSource: class {},
  Utils: {},
  getRootLayout: vi.fn(),
  isIOS: false,
  isAndroid: false,
}));
vi.mock('@nativescript/angular', () => ({
  registerElement: vi.fn(),
  generateNativeScriptView: vi.fn(),
}));

@Component({
  imports: [DsyDatepicker, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyDatepicker [formField]="fields.date" minDate="2026-12-01" maxDate="2027-01-15" />
  `,
})
class DatepickerHost {
  readonly delivery = signal<{ date: string | null }>({ date: '2026-12-10' });
  readonly locked = signal(false);
  readonly fields = form(this.delivery, (path) => readonly(path.date, this.locked));
}

describe('Native Datepicker', () => {
  it('opens from the native button and marks the field touched when dismissed', async () => {
    const closed = new Subject<DsyPopoverCloseReason>();
    const close = vi.fn(() => closed.next('dismiss'));
    const open = vi.fn(() => ({ closed, close, opened: Promise.resolve() }));
    TestBed.overrideProvider(DsyPopoverService, { useValue: { open } });
    const fixture = TestBed.createComponent(DatepickerHost);
    await fixture.whenStable();
    const picker = fixture.debugElement
      .query(By.directive(DsyDatepicker))
      .injector.get(DsyDatepicker);
    const editor = fixture.debugElement.query(By.css('textfield')).nativeElement;
    const trigger = fixture.debugElement.query(By.css('button'));
    editor.dismissSoftInput = vi.fn();

    trigger.triggerEventHandler('tap', {});
    expect(editor.dismissSoftInput).toHaveBeenCalledOnce();
    expect(open).toHaveBeenCalledWith(
      trigger.nativeElement,
      expect.anything(),
      expect.objectContaining({ presentation: 'native' }),
    );
    expect(picker.opened()).toBe(true);

    picker.close();
    expect(close).toHaveBeenCalledOnce();
    expect(picker.opened()).toBe(false);
    expect(fixture.componentInstance.fields.date().touched()).toBe(true);
  });

  it('preserves the committed date when typed text is invalid and commits a valid replacement', async () => {
    const fixture = TestBed.createComponent(DatepickerHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const editor = fixture.debugElement.query(By.css('textfield'));
    const type = (value: string) =>
      editor.triggerEventHandler('textChange', {
        object: editor.nativeElement,
        value,
      });

    type('2026-12-32');
    editor.triggerEventHandler('blur', {});
    await fixture.whenStable();
    expect(host.delivery().date).toBe('2026-12-10');
    expect(
      host.fields
        .date()
        .errors()
        .map((error) => error.kind),
    ).toContain('datepickerParse');
    expect(editor.nativeElement.text).toBe('2026-12-32');

    type('2026-12-18');
    await fixture.whenStable();
    expect(host.delivery().date).toBe('2026-12-18');
    expect(host.fields.date().errors()).toHaveLength(0);
    expect(host.fields.date().touched()).toBe(true);
  });

  it('checks bounds and leaves a read-only date unchanged when a stale event arrives', async () => {
    const fixture = TestBed.createComponent(DatepickerHost);
    await fixture.whenStable();
    const host = fixture.componentInstance;
    const editor = fixture.debugElement.query(By.css('textfield'));
    const type = (value: string) =>
      editor.triggerEventHandler('textChange', {
        object: editor.nativeElement,
        value,
      });

    type('2027-02-01');
    await fixture.whenStable();
    expect(host.delivery().date).toBe('2026-12-10');
    expect(
      host.fields
        .date()
        .errors()
        .map((error) => error.kind),
    ).toContain('datepickerMax');
    host.delivery.set({ date: '2026-12-21' });
    host.locked.set(true);
    await fixture.whenStable();

    type('2026-12-18');
    await fixture.whenStable();
    expect(host.delivery().date).toBe('2026-12-21');
    expect(editor.nativeElement.text).toBe('2026-12-21');
  });
});
