import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyCollapse } from '@ngx-daisy/native/collapse';
import { DsyAccordion } from './accordion';

vi.mock('@nativescript/core', () => ({ isIOS: false, isAndroid: false, Utils: {} }));
vi.mock('@nativescript/core/accessibility', () => ({
  IOSPostAccessibilityNotificationType: { Layout: 'layout' },
}));
vi.mock('@nativescript/core/animation-frame', () => ({
  requestAnimationFrame: vi.fn(),
  cancelAnimationFrame: vi.fn(),
}));

@Component({
  imports: [DsyAccordion, DsyCollapse],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyCollapse title="Standalone">
      <Label text="Independent details"></Label>
    </StackLayout>
    <StackLayout dsyAccordion [multi]="multi()">
      <StackLayout
        dsyCollapse
        title="Shipping"
        [opened]="shipping()"
        (openedChange)="shipping.set($event)"
      >
        <TextField text="Courier draft"></TextField>
        <StackLayout dsyCollapse title="Nested details">
          <Label text="Nested content"></Label>
        </StackLayout>
      </StackLayout>
      <StackLayout dsyCollapse title="Returns" [disabled]="locked()" />
    </StackLayout>
  `,
})
class Host {
  readonly multi = signal(false);
  readonly shipping = signal(true);
  readonly locked = signal(true);
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const host = fixture.componentInstance;
  const accordion = fixture.debugElement.query(By.directive(DsyAccordion))
    .componentInstance as DsyAccordion;
  const items = fixture.debugElement.queryAll(By.directive(DsyCollapse));
  const [standalone, shipping, nested, returns] = items.map(
    (item) => item.componentInstance as DsyCollapse,
  );
  const heading = (index: number) => items[index].query(By.directive(DsyButton));
  return { fixture, host, accordion, items, standalone, shipping, nested, returns, heading };
}

it('coordinates only its own disclosures and distinguishes disabled presses from model changes', () => {
  const { fixture, host, standalone, shipping, nested, returns, heading } = setup();
  heading(0).triggerEventHandler('tap', {});
  heading(2).triggerEventHandler('tap', {});
  heading(3).triggerEventHandler('tap', {});
  fixture.detectChanges();
  expect(standalone.opened()).toBe(true);
  expect(nested.opened()).toBe(true);
  expect(shipping.opened()).toBe(true);
  expect(returns.opened()).toBe(false);
  expect(heading(3).nativeElement.isEnabled).toBe(false);

  returns.open();
  fixture.detectChanges();
  expect(returns.opened()).toBe(true);
  expect(heading(3).nativeElement.accessibilityValue).toBe('Expanded');
  expect(host.shipping()).toBe(false);
  expect(standalone.opened()).toBe(true);
  expect(nested.opened()).toBe(true);
});

it('opens all only in multi mode and retains the active item when single mode resumes', () => {
  const { fixture, host, accordion, shipping, returns, heading } = setup();
  accordion.openAll();
  expect(returns.opened()).toBe(false);
  host.multi.set(true);
  fixture.detectChanges();
  accordion.openAll();
  fixture.detectChanges();
  expect(shipping.opened()).toBe(true);
  expect(returns.opened()).toBe(true);
  host.multi.set(false);
  fixture.detectChanges();
  expect(shipping.opened()).toBe(false);
  expect(returns.opened()).toBe(true);
  accordion.closeAll();
  fixture.detectChanges();
  expect(heading(3).nativeElement.accessibilityValue).toBe('Collapsed');
});

it('preserves projected input on close and restores focus only from inside the panel', () => {
  const { fixture, items, shipping, heading } = setup();
  const element = items[1].nativeElement;
  const editor = element.querySelector('textfield');
  const clip = element.querySelector('.dsy-native-collapse-panel');
  expect(clip).toBeTruthy();
  editor.text = 'Ring the side bell';
  let hasFocus = true;
  const focus = vi.fn(() => {
    hasFocus = false;
    return true;
  });
  clip.isLoaded = true;
  clip.android = { hasFocus: () => hasFocus };
  Object.assign(heading(1).nativeElement, { isLoaded: true, focus });
  shipping.close();
  fixture.detectChanges();
  expect(focus).toHaveBeenCalledTimes(1);
  expect(clip.accessibilityHidden).toBe(true);
  expect(clip.isUserInteractionEnabled).toBe(false);
  expect(clip.visibility).toBe('collapse');
  shipping.open();
  fixture.detectChanges();
  expect(element.querySelector('textfield')).toBe(editor);
  expect(editor.text).toBe('Ring the side bell');
  shipping.close();
  fixture.detectChanges();
  expect(focus).toHaveBeenCalledTimes(1);
});
