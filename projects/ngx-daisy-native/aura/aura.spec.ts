import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyAura, type DsyAuraPreset } from './public-api';

vi.mock('@nativescript/core', () => ({ isIOS: true, Utils: {} }));

@Component({
  imports: [DsyAura, DsyButton],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <GridLayout dsyAura [preset]="preset()" glow dual>
      <Button dsyButton text="Approve launch" (pressed)="approved.set(true)"></Button>
    </GridLayout>
  `,
})
class Host {
  readonly preset = signal<DsyAuraPreset>('gold');
  readonly approved = signal(false);
}

it('styles the decorative frame while the same projected native control stays actionable', async () => {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const aura = fixture.debugElement.query(By.directive(DsyAura)).nativeElement;
  const button = fixture.debugElement.query(By.directive(DsyButton));
  expect(aura.classList.contains('dsy-native-aura-gold')).toBe(true);
  expect(aura.classList.contains('dsy-native-aura-glow')).toBe(true);
  expect(aura.classList.contains('dsy-native-aura-dual')).toBe(true);

  fixture.componentInstance.preset.set('holo');
  await fixture.whenStable();
  expect(aura.classList.contains('dsy-native-aura-holo')).toBe(true);
  expect(fixture.debugElement.query(By.directive(DsyButton)).nativeElement).toBe(
    button.nativeElement,
  );
  button.triggerEventHandler('tap', {});
  expect(fixture.componentInstance.approved()).toBe(true);
});
