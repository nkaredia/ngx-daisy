import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { DsyFormField } from '@ngx-daisy/native/form-field';
import { DsyInput } from '@ngx-daisy/native/input';
import { DsyLabel } from '@ngx-daisy/native/label';
import { DsyValidatorHint } from '@ngx-daisy/native/validator';

vi.mock('@nativescript/core', () => ({ isIOS: false, Application: {}, ScrollView: class {} }));

@Component({
  imports: [DsyFormField, DsyInput, DsyLabel, DsyValidatorHint, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyFormField label="Receipt email" hint="We send a copy here.">
      <Label dsyLabel decorative text="Receipt email"></Label>
      <TextField dsyInput [formField]="fields.email" [label]="labelOverride()" />
      <Label dsyValidatorHint [showHint]="showHint()"></Label>
    </StackLayout>
  `,
})
class FieldPresentationHost {
  readonly contact = signal({ email: '' });
  readonly fields = form(this.contact, (path) =>
    required(path.email, { message: 'Provide a receipt email.' }),
  );
  readonly labelOverride = signal('');
  readonly showHint = signal(false);
}

it('projects one visible label and forwards its tap to the bound native control', async () => {
  const fixture = TestBed.createComponent(FieldPresentationHost);
  await fixture.whenStable();
  const label = fixture.debugElement.query(By.directive(DsyLabel));
  const input = fixture.debugElement.query(By.directive(DsyInput));
  expect(fixture.debugElement.queryAll(By.directive(DsyLabel))).toHaveLength(1);
  expect(label.nativeElement.getAttribute('text')).toBe('Receipt email');
  expect(label.nativeElement.accessible).toBe(false);
  expect(input.nativeElement.accessibilityLabel).toBe('Receipt email');

  const focus = vi.spyOn(input.nativeElement, 'focus');
  label.triggerEventHandler('tap', {});
  expect(focus).toHaveBeenCalledOnce();

  fixture.componentInstance.labelOverride.set('Contact email');
  await fixture.whenStable();
  expect(input.nativeElement.accessibilityLabel).toBe('Contact email');
});

it('allows a standalone label to target a native focus method', async () => {
  const fixture = TestBed.createComponent(DsyLabel);
  await fixture.whenStable();
  expect(fixture.nativeElement.accessible).toBe(true);

  const focus = vi.fn();
  fixture.componentRef.setInput('dsyLabelFor', { focus });
  await fixture.whenStable();
  fixture.debugElement.triggerEventHandler('tap', {});
  expect(focus).toHaveBeenCalledOnce();
});

it('uses one custom message while keeping validation on the Angular field', async () => {
  const fixture = TestBed.createComponent(FieldPresentationHost);
  await fixture.whenStable();
  const message = fixture.debugElement.query(By.directive(DsyValidatorHint)).nativeElement;
  const input = fixture.debugElement.query(By.directive(DsyInput));
  expect(fixture.debugElement.queryAll(By.directive(DsyValidatorHint))).toHaveLength(1);
  expect(message.visibility).toBe('collapsed');
  expect(input.nativeElement.accessibilityHint).toBe('We send a copy here.');

  input.triggerEventHandler('blur', {});
  await fixture.whenStable();
  expect(message.visibility).toBe('visible');
  expect(message.text).toBe('Provide a receipt email.');
  expect(message.classList.contains('dsy-native-field-error')).toBe(true);
  expect(input.nativeElement.accessibilityHint).toBe('Provide a receipt email.');

  fixture.componentInstance.showHint.set(true);
  input.triggerEventHandler('textChange', {
    value: 'maya@example.com',
    object: input.nativeElement,
  });
  await fixture.whenStable();
  expect(message.text).toBe('We send a copy here.');
  expect(message.classList.contains('dsy-native-field-error')).toBe(false);
  expect(input.nativeElement.accessibilityHint).toBe('We send a copy here.');
});
