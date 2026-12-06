import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form, required } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { DsyStep, DsySteps, type DsyStepsMode } from './public-api';

vi.mock('@nativescript/core', () => ({ isIOS: true, isAndroid: false, Utils: {} }));
vi.mock('@nativescript/core/accessibility', () => ({
  IOSPostAccessibilityNotificationType: { Layout: 'layout' },
}));
vi.mock('@nativescript/core/animation-frame', () => ({
  requestAnimationFrame: vi.fn(),
  cancelAnimationFrame: vi.fn(),
}));

@Component({
  imports: [DsySteps, DsyStep],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsySteps linear [mode]="mode()">
      <StackLayout dsyStep label="Details" [stepControl]="fields.name" current>
        <TextField text="Retained details"></TextField>
      </StackLayout>
      <StackLayout dsyStep label="Review"></StackLayout>
    </StackLayout>
  `,
})
class Host {
  readonly name = signal({ name: '' });
  readonly fields = form(this.name, (path) => required(path.name));
  readonly mode = signal<DsyStepsMode>('workflow');
}

it('guards workflow progression with Signal Forms and retains projected step panels', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.componentInstance;
  const steps = fixture.debugElement.query(By.directive(DsySteps)).componentInstance as DsySteps;
  const change = vi.fn();
  steps.selectionChange.subscribe(change);
  const [details, review] = fixture.debugElement
    .queryAll(By.directive(DsyStep))
    .map((step) => step.nativeElement);
  const input = details.querySelector('textfield');
  expect(steps.next()).toBe(false);
  expect(host.fields.name().touched()).toBe(true);
  expect(change).not.toHaveBeenCalled();

  host.name.set({ name: 'Redwood Studio' });
  await fixture.whenStable();
  expect(steps.next()).toBe(true);
  await fixture.whenStable();
  expect(change).toHaveBeenCalledOnce();
  expect(details.visibility).toBe('collapse');
  expect(review.visibility).toBe('visible');

  expect(steps.previous()).toBe(true);
  await fixture.whenStable();
  expect(details.visibility).toBe('visible');
  expect(details.querySelector('textfield')).toBe(input);

  host.mode.set('progress');
  await fixture.whenStable();
  expect(details.visibility).toBe('collapse');
  expect(review.visibility).toBe('collapse');
  expect(steps.next()).toBe(false);
  expect(fixture.nativeElement.querySelectorAll('.dsy-native-step-milestone')).toHaveLength(2);
});
