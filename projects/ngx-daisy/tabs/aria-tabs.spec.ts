import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Dir } from '@angular/cdk/bidi';
import { provideDaisyUI } from '@ngx-daisy/cdk/config';
import {
  DsyAriaTabs,
  DsyAriaTabList,
  DsyAriaTab,
  DsyAriaTabPanel,
  DsyAriaTabContent,
} from '@ngx-daisy/cdk/tabs';

@Component({
  imports: [Dir, DsyAriaTabs, DsyAriaTabList, DsyAriaTab, DsyAriaTabPanel, DsyAriaTabContent],
  template: `<div [dir]="direction()">
    <dsy-aria-tabs variant="lift" [placement]="placement()">
      <div
        dsyAriaTabList
        [(selectedTab)]="selected"
        [selectionMode]="mode()"
        [softDisabled]="soft()"
        [disabled]="disabled()"
        [orientation]="orientation()"
        aria-label="Preferences"
      >
        <button dsyAriaTab value="profile">Profile</button
        ><button
          dsyAriaTab
          value="locked"
          disabled
          (click)="blockedClicks.set(blockedClicks() + 1)"
        >
          Locked</button
        ><button dsyAriaTab value="billing" (click)="allowedClicks.set(allowedClicks() + 1)">
          Billing
        </button>
      </div>
      <section dsyAriaTabPanel value="profile" [preserveContent]="true">
        <ng-template dsyAriaTabContent><input aria-label="Draft" value="Original" /></ng-template>
      </section>
      <section dsyAriaTabPanel value="locked">
        <ng-template dsyAriaTabContent>Locked</ng-template>
      </section>
      <section dsyAriaTabPanel value="billing" [preserveContent]="true">
        <ng-template dsyAriaTabContent>Billing details</ng-template>
      </section>
    </dsy-aria-tabs>
  </div>`,
})
class Host {
  readonly selected = signal<string | undefined>('profile');
  readonly mode = signal<'follow' | 'explicit'>('follow');
  readonly direction = signal<'ltr' | 'rtl'>('ltr');
  readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
  readonly placement = signal<'top' | 'bottom'>('top');
  readonly soft = signal(false);
  readonly disabled = signal(false);
  readonly blockedClicks = signal(0);
  readonly allowedClicks = signal(0);
}
async function create() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  return { fixture, state: fixture.componentInstance, root: fixture.nativeElement as HTMLElement };
}
function key(element: HTMLElement, key: string) {
  element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('Opt-in Angular Aria tabs', () => {
  it('links explicit values and hides/inerts inactive panels without changing the native layout', async () => {
    const { root } = await create();
    const tabs = root.querySelectorAll<HTMLButtonElement>('[dsyAriaTab]'),
      panels = root.querySelectorAll<HTMLElement>('[dsyAriaTabPanel]');
    expect(tabs[0].getAttribute('aria-controls')).toBe(
      panels[0].querySelector('[role=tabpanel]')!.id,
    );
    expect(panels[0].querySelector('[role=tabpanel]')!.getAttribute('aria-labelledby')).toBe(
      tabs[0].id,
    );
    expect(panels[2].hidden).toBe(true);
    expect(panels[2].hasAttribute('inert')).toBe(true);
    expect(panels[0].parentElement?.tagName).toBe('DSY-ARIA-TABS');
    expect(root.querySelector('[role=tablist]')!.getAttribute('aria-label')).toBe('Preferences');
  });
  it('automatically selects on arrows, skips disabled controls and wraps', async () => {
    const { fixture, root, state } = await create();
    const tabs = root.querySelectorAll<HTMLButtonElement>('[dsyAriaTab]');
    tabs[0].focus();
    key(tabs[0], 'ArrowRight');
    await fixture.whenStable();
    expect(state.selected()).toBe('billing');
    expect(document.activeElement).toBe(tabs[2]);
    key(tabs[2], 'ArrowRight');
    await fixture.whenStable();
    expect(state.selected()).toBe('profile');
  });
  it('supports manual activation and vertical orientation', async () => {
    const { fixture, root, state } = await create();
    state.mode.set('explicit');
    state.orientation.set('vertical');
    await fixture.whenStable();
    const tabs = root.querySelectorAll<HTMLButtonElement>('[dsyAriaTab]');
    tabs[0].focus();
    key(tabs[0], 'ArrowDown');
    await fixture.whenStable();
    expect(state.selected()).toBe('profile');
    expect(document.activeElement).toBe(tabs[2]);
    key(tabs[2], 'Enter');
    await fixture.whenStable();
    expect(state.selected()).toBe('billing');
  });
  it('uses Angular directionality for RTL navigation', async () => {
    const { fixture, root, state } = await create();
    state.direction.set('rtl');
    await fixture.whenStable();
    const tabs = root.querySelectorAll<HTMLButtonElement>('[dsyAriaTab]');
    tabs[0].focus();
    key(tabs[0], 'ArrowLeft');
    await fixture.whenStable();
    expect(state.selected()).toBe('billing');
  });
  it('retains edited content and restores focus when selection leaves the focused panel', async () => {
    const { fixture, root, state } = await create();
    const input = root.querySelector('input')!;
    input.value = 'Edited';
    input.focus();
    state.selected.set('billing');
    await fixture.whenStable();
    expect(document.activeElement).toBe(root.querySelectorAll('[dsyAriaTab]')[2]);
    state.selected.set('profile');
    await fixture.whenStable();
    expect(root.querySelector('input')).toBe(input);
    expect(input.value).toBe('Edited');
  });
  it('guards app handlers for both soft-disabled tabs and a disabled list', async () => {
    const { fixture, root, state } = await create();
    state.soft.set(true);
    await fixture.whenStable();
    const tabs = root.querySelectorAll<HTMLButtonElement>('[dsyAriaTab]');
    expect(tabs[1].disabled).toBe(false);
    tabs[1].click();
    expect(state.blockedClicks()).toBe(0);
    state.disabled.set(true);
    await fixture.whenStable();
    tabs[2].click();
    expect(state.allowedClicks()).toBe(0);
    expect(state.selected()).toBe('profile');
  });
  it('retains daisyUI customization and bottom placement', async () => {
    TestBed.configureTestingModule({
      providers: [provideDaisyUI({ prefix: 'd-', tailwindPrefix: 'tw' })],
    });
    const { fixture, root, state } = await create();
    state.placement.set('bottom');
    await fixture.whenStable();
    expect(root.querySelector('[dsyAriaTab]')!.classList.contains('tw:d-tab')).toBe(true);
    expect(root.querySelector('[dsyAriaTab]')!.classList.contains('d-tab')).toBe(true);
    expect(root.querySelector('[dsyAriaTabList]')!.classList.contains('tw:d-tabs-lift')).toBe(true);
    expect(root.querySelector('dsy-aria-tabs')!.getAttribute('data-placement')).toBe('bottom');
  });
});
