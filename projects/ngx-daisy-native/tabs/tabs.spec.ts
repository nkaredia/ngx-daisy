import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyTab, DsyTabPanel, DsyTabs } from './public-api';

vi.mock('@nativescript/core', () => ({ isIOS: true, isAndroid: false, Utils: {} }));
vi.mock('@nativescript/core/accessibility', () => ({
  IOSPostAccessibilityNotificationType: { Layout: 'layout' },
}));
vi.mock('@nativescript/core/animation-frame', () => ({
  requestAnimationFrame: vi.fn(),
  cancelAnimationFrame: vi.fn(),
}));

@Component({
  imports: [DsyTabs, DsyTab, DsyTabPanel],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyTabs [(selectedIndex)]="index" [(selectedValue)]="selected">
      @for (tab of ordered(); track tab) {
        <Button dsyTab [value]="tab" [text]="tab" [disabled]="tab === 'security'"></Button>
      }
      <StackLayout dsyTabPanel value="profile"
        ><TextField text="Retained edit"></TextField
      ></StackLayout>
      <StackLayout dsyTabPanel value="billing"><Label text="Billing details"></Label></StackLayout>
      <StackLayout dsyTabPanel value="security"
        ><Label text="Security details"></Label
      ></StackLayout>
    </GridLayout>
  `,
})
class Host {
  readonly ordered = signal(['profile', 'billing', 'security']);
  readonly selected = signal<string | undefined>('profile');
  readonly index = signal(0);
}

it('supports named reorder, guards disabled activation and retains inactive panel content', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.componentInstance;
  const tabs = () => fixture.debugElement.queryAll(By.directive(DsyTab));
  const panels = fixture.debugElement.queryAll(By.directive(DsyTabPanel));
  const [profile, billing] = panels.map((panel) => panel.nativeElement);
  const original = profile.querySelector('textfield');
  const resign = vi.fn();
  profile.ios = { isFirstResponder: true, resignFirstResponder: resign };
  profile.isLoaded = true;

  tabs()[2].triggerEventHandler('tap', {});
  expect(host.selected()).toBe('profile');
  const billingButton = tabs()[1].nativeElement;
  billingButton.isLoaded = true;
  const focus = vi.spyOn(billingButton, 'focus');
  tabs()[1].triggerEventHandler('tap', {});
  await fixture.whenStable();
  expect(host.selected()).toBe('billing');
  expect(host.index()).toBe(1);
  expect(resign).toHaveBeenCalledOnce();
  expect(focus).toHaveBeenCalledOnce();
  expect(profile.getAttribute('visibility')).toBe('collapse');
  expect(profile.getAttribute('accessibilityHidden')).toBe('true');
  expect(profile.getAttribute('isUserInteractionEnabled')).toBe('false');
  expect(profile.querySelector('textfield')).toBe(original);
  expect(billing.getAttribute('visibility')).toBe('visible');

  host.ordered.set(['billing', 'profile', 'security']);
  await fixture.whenStable();
  expect(tabs()[0].nativeElement.accessibilityState).toBe('selected');
  expect(billing.getAttribute('visibility')).toBe('visible');
  host.selected.set(undefined);
  host.index.set(1);
  await fixture.whenStable();
  expect(profile.getAttribute('visibility')).toBe('visible');
  expect(billing.getAttribute('visibility')).toBe('collapse');
});
