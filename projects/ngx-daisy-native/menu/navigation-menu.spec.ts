import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyLink } from '@ngx-daisy/native/link';
import { DsyMenu, DsyMenuItem, DsyMenuSubmenu } from './navigation-menu';

vi.mock('@nativescript/core', () => ({ isIOS: true, isAndroid: false, Utils: {} }));
vi.mock('@nativescript/core/accessibility', () => ({
  IOSPostAccessibilityNotificationType: { Layout: 'layout' },
}));
vi.mock('@nativescript/core/animation-frame', () => ({
  requestAnimationFrame: vi.fn(),
  cancelAnimationFrame: vi.fn(),
}));

@Component({
  imports: [DsyMenu, DsyMenuSubmenu, DsyMenuItem, DsyLink],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyMenu>
      <Button
        dsyMenuItem
        dsyLink
        text="Reports"
        [active]="route() === 'reports'"
        (pressed)="route.set('reports')"
      ></Button>
      <Button dsyMenuItem dsyLink text="Audit log" disabled (pressed)="route.set('audit')"></Button>
      <StackLayout dsyMenuSubmenu title="Projects" [(opened)]="expanded">
        <Button dsyMenuItem dsyLink text="Recent projects" (pressed)="route.set('recent')"></Button>
      </StackLayout>
    </StackLayout>
  `,
})
class Host {
  readonly route = signal('overview');
  readonly expanded = signal(false);
}

it('keeps link activation app-owned and delegates a retained submenu to Collapse', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const [reports, audit, recent] = fixture.debugElement.queryAll(By.directive(DsyLink));
  const opener = fixture.debugElement.query(By.directive(DsyButton));
  const panel = fixture.nativeElement.querySelector('.dsy-native-collapse-panel');
  expect(panel.accessibilityHidden).toBe(true);

  audit.triggerEventHandler('tap', {});
  expect(fixture.componentInstance.route()).toBe('overview');
  reports.triggerEventHandler('tap', {});
  await fixture.whenStable();
  expect(fixture.componentInstance.route()).toBe('reports');
  expect(reports.nativeElement.accessibilityState).toBe('selected');

  opener.triggerEventHandler('tap', {});
  await fixture.whenStable();
  expect(fixture.componentInstance.expanded()).toBe(true);
  expect(panel.accessibilityHidden).toBe(false);
  recent.triggerEventHandler('tap', {});
  expect(fixture.componentInstance.route()).toBe('recent');
  fixture.componentInstance.expanded.set(false);
  await fixture.whenStable();
  expect(panel.accessibilityHidden).toBe(true);
});
