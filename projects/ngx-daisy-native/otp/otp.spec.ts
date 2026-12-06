import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, readonly } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { DsyOtp } from './otp';

@Component({
  imports: [DsyOtp, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyOtp [formField]="fields.code" [length]="4" (completed)="completed($event)" />
  `,
})
class OtpHost {
  readonly values = signal({ code: '' });
  readonly locked = signal(false);
  readonly fields = form(this.values, (path) => readonly(path.code, this.locked));
  readonly completed = vi.fn();
}

describe('Native OTP', () => {
  it('normalizes a formatted paste before truncation and ignores the native text echo', () => {
    const fixture = TestBed.createComponent(OtpHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const editors = fixture.debugElement.queryAll(By.css('textfield'));
    expect(editors).toHaveLength(1);
    const editor = editors[0];
    const object = editor.nativeElement;

    editor.triggerEventHandler('textChange', { object, value: '0 2-7 5 5' });
    editor.triggerEventHandler('textChange', { object, value: '0275' });
    fixture.detectChanges();

    expect(host.values().code).toBe('0275');
    expect(object.text).toBe('0275');
    expect(host.completed).toHaveBeenCalledExactlyOnceWith('0275');
    expect(host.fields.code().touched()).toBe(false);

    editor.triggerEventHandler('blur', {});
    fixture.detectChanges();
    expect(host.fields.code().touched()).toBe(true);
  });

  it('restores the prior text after a stale native event while read-only', () => {
    const fixture = TestBed.createComponent(OtpHost);
    fixture.componentInstance.values.set({ code: '0123' });
    fixture.componentInstance.locked.set(true);
    fixture.detectChanges();
    const editor = fixture.debugElement.query(By.css('textfield'));
    const object = editor.nativeElement;
    object.text = '9876';

    editor.triggerEventHandler('textChange', { object, value: '9876' });
    editor.triggerEventHandler('blur', {});
    fixture.detectChanges();

    expect(fixture.componentInstance.values().code).toBe('0123');
    expect(object.text).toBe('0123');
    expect(fixture.componentInstance.completed).not.toHaveBeenCalled();
    expect(fixture.componentInstance.fields.code().touched()).toBe(false);
  });

  it('lets the native editor commit the last digit before dismissing the keyboard', async () => {
    const fixture = TestBed.createComponent(OtpHost);
    fixture.detectChanges();
    const otp = fixture.debugElement.query(By.directive(DsyOtp)).injector.get(DsyOtp);
    const editor = fixture.debugElement.query(By.css('textfield')).nativeElement;
    editor.isLoaded = true;
    editor.dismissSoftInput = vi.fn();
    editor.focus = vi.fn();

    otp.blur();
    expect(editor.dismissSoftInput).not.toHaveBeenCalled();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(editor.dismissSoftInput).toHaveBeenCalledTimes(1);

    otp.blur();
    otp.focus();
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
    expect(editor.focus).toHaveBeenCalledTimes(1);
    expect(editor.dismissSoftInput).toHaveBeenCalledTimes(1);
  });
});
