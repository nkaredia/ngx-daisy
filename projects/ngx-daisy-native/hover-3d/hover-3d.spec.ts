import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyHover3d } from './public-api';

vi.mock('@nativescript/core', () => ({ isIOS: true, Utils: {} }));

afterEach(() => vi.unstubAllGlobals());

@Component({
  imports: [DsyButton, DsyHover3d],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyHover3d [tilted]="tilted()" [disabled]="disabled()">
      <Button dsyButton text="Open collection" (pressed)="opened.set(true)"></Button>
    </GridLayout>
  `,
})
class Host {
  readonly tilted = signal(false);
  readonly disabled = signal(false);
  readonly opened = signal(false);
}

it('tilts the projected wrapper only under explicit state and preserves its native action', async () => {
  let reduced = false;
  vi.stubGlobal('UIAccessibilityIsReduceMotionEnabled', () => reduced);
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.componentInstance;
  const effect = fixture.debugElement.query(By.directive(DsyHover3d));
  const surface = effect.nativeElement.querySelector('.dsy-native-hover-3d-surface');
  effect.triggerEventHandler('loaded', {});
  host.tilted.set(true);
  await fixture.whenStable();
  expect(surface.rotateX).toBe(6);
  expect(surface.rotateY).toBe(-10);
  expect(effect.nativeElement.rotateX).toBeUndefined();

  const button = fixture.debugElement.query(By.directive(DsyButton));
  button.triggerEventHandler('tap', {});
  expect(host.opened()).toBe(true);

  reduced = true;
  host.tilted.set(false);
  await fixture.whenStable();
  expect(surface.rotateX).toBe(0);
  expect(surface.rotateY).toBe(0);
  host.tilted.set(true);
  await fixture.whenStable();
  expect(surface.rotateX).toBe(0);
});
