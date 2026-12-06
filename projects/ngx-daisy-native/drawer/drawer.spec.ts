import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyDrawer, type DsyDrawerMode } from './drawer';
import { DsyPopoverService } from '@ngx-daisy/native/popover';

vi.mock('@nativescript/core', () => ({
  AbsoluteLayout: class {},
  Application: {},
  CSSType: () => () => {},
  GridLayout: class {},
  isIOS: false,
  isAndroid: false,
  getRootLayout: vi.fn(),
  Utils: {},
}));
vi.mock('@nativescript/angular', () => ({
  registerElement: vi.fn(),
  generateNativeScriptView: vi.fn(),
}));

@Component({
  imports: [DsyDrawer],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout
      dsyDrawer
      [opened]="opened()"
      (openedChange)="opened.set($event)"
      [mode]="mode()"
      [disableClose]="locked()"
    >
      <Label text="Main content"></Label>
      <Label dsyDrawerPanel text="Navigation"></Label>
    </GridLayout>
  `,
})
class DrawerHost {
  readonly opened = signal(false);
  readonly mode = signal<DsyDrawerMode>('over');
  readonly locked = signal(false);
}

async function setup() {
  TestBed.overrideProvider(DsyPopoverService, { useValue: { closeActive: vi.fn(() => false) } });
  const fixture = TestBed.createComponent(DrawerHost);
  await fixture.whenStable();
  const drawer = fixture.debugElement.query(By.directive(DsyDrawer));
  const content = drawer.nativeElement.children[0];
  const backdrop = drawer.query(By.css('.dsy-native-drawer-backdrop'));
  return { fixture, drawer, content, backdrop };
}

it('isolates background interaction only in over mode and preserves the panel while switching modes', async () => {
  const { fixture, drawer, content } = await setup();
  const host = fixture.componentInstance;
  host.opened.set(true);
  await fixture.whenStable();
  expect(content.isUserInteractionEnabled).toBe(false);
  expect(content.accessibilityHidden).toBe(true);
  expect(drawer.nativeElement.columns).toBe('0, *');

  host.mode.set('side');
  await fixture.whenStable();
  expect(content.isUserInteractionEnabled).toBe(true);
  expect(content.accessibilityHidden).toBe(false);
  expect(drawer.nativeElement.columns).toBe('288, *');
  expect(drawer.nativeElement.textContent).not.toBeNull();
  expect(host.opened()).toBe(true);
});

it('ignores backdrop dismissal while locked but allows explicit close', async () => {
  const { fixture, drawer, backdrop } = await setup();
  const host = fixture.componentInstance;
  host.opened.set(true);
  host.locked.set(true);
  await fixture.whenStable();

  backdrop.triggerEventHandler('tap', {});
  expect(host.opened()).toBe(true);
  drawer.injector.get(DsyDrawer).close();
  await fixture.whenStable();
  expect(host.opened()).toBe(false);
});
