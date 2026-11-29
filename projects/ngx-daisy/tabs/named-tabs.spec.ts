import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Dir } from '@angular/cdk/bidi';
import { provideDaisyUI } from '@ngx-daisy/cdk/config';
import { DsyTabs, DsyTab, DsyTabPanel } from '@ngx-daisy/cdk/tabs';

@Component({
  imports: [Dir, DsyTabs, DsyTab, DsyTabPanel],
  template: `
    <div [dir]="direction()">
      <dsy-tabs
        label="Preferences"
        variant="lift"
        [(selectedIndex)]="selectedIndex"
        [(selectedValue)]="selectedValue"
        [activation]="activation()"
        [orientation]="orientation()"
        [placement]="placement()"
      >
        @for (id of order(); track id) {
          <button
            dsyTab
            [value]="id"
            [label]="id === 'billing' ? 'Invoices' : ''"
            [disabled]="locked() || id === 'locked'"
          >
            {{ id }}
          </button>
        }
        <section dsyTabPanel value="profile"><input aria-label="Draft" value="Original" /></section>
        <section dsyTabPanel value="billing">Billing details</section>
        <section dsyTabPanel value="locked">Locked details</section>
        <section dsyTabPanel value="unknown">Unmatched panel</section>
      </dsy-tabs>
    </div>
  `,
})
class Host {
  readonly order = signal(['profile', 'locked', 'billing']);
  readonly selectedIndex = signal(0);
  readonly selectedValue = signal<string | undefined>('billing');
  readonly activation = signal<'automatic' | 'manual'>('automatic');
  readonly direction = signal<'ltr' | 'rtl'>('ltr');
  readonly orientation = signal<'horizontal' | 'vertical'>('horizontal');
  readonly placement = signal<'top' | 'bottom'>('top');
  readonly locked = signal(false);
}

async function create() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    state: fixture.componentInstance,
    root,
    buttons: () => Array.from(root.querySelectorAll<HTMLButtonElement>('button[dsyTab]')),
    panels: root.querySelectorAll<HTMLElement>('[dsyTabPanel]'),
  };
}

function key(target: HTMLElement, key: string, keyCode: number): void {
  target.dispatchEvent(
    new KeyboardEvent('keydown', { key, keyCode, bubbles: true, cancelable: true }),
  );
}

describe('DsyTabs named values', () => {
  it('links panels by value independently of order and keeps the selection on reorder', async () => {
    const { buttons, panels, root, fixture, state } = await create();
    const billing = buttons()[2];
    expect(billing.value).toBe('billing');
    expect(billing.tabIndex).toBe(0);
    expect(billing.getAttribute('aria-controls')).toBe(panels[1].id);
    expect(panels[1].getAttribute('aria-labelledby')).toBe(billing.id);
    expect(panels[1].hidden).toBe(false);
    expect(panels[0].hidden).toBe(true);
    expect(panels[0].hasAttribute('inert')).toBe(true);
    expect(root.querySelector('[role=tablist]')!.getAttribute('aria-label')).toBe('Preferences');

    state.order.set(['billing', 'profile', 'locked']);
    await fixture.whenStable();
    expect(buttons()[0]).toBe(billing);
    expect(billing.getAttribute('aria-selected')).toBe('true');
    expect(panels[1].hidden).toBe(false);
  });

  it('accepts writes through both models and updates both on interaction', async () => {
    const { buttons, panels, fixture, state } = await create();
    state.selectedIndex.set(1);
    await fixture.whenStable();
    expect(panels[0].hidden).toBe(false);

    state.selectedValue.set('profile');
    await fixture.whenStable();
    buttons()[2].click();
    await fixture.whenStable();
    expect(state.selectedValue()).toBe('billing');
    expect(state.selectedIndex()).toBe(2);
    expect(panels[1].hidden).toBe(false);

    state.selectedValue.set(undefined);
    state.selectedIndex.set(0);
    await fixture.whenStable();
    expect(panels[0].hidden).toBe(false);
  });

  it('uses a supplied name when both selection inputs change together', async () => {
    const { panels, fixture, state } = await create();
    state.selectedValue.set('profile');
    await fixture.whenStable();
    state.selectedValue.set('billing');
    state.selectedIndex.set(1);
    await fixture.whenStable();
    expect(panels[1].hidden).toBe(false);
  });

  it('keeps requested names through missing, disabled and restored options', async () => {
    const { buttons, panels, fixture, state } = await create();
    state.order.set(['profile', 'locked']);
    await fixture.whenStable();
    expect(state.selectedValue()).toBe('billing');
    expect(panels[0].hidden).toBe(false);
    expect(panels[1].getAttribute('aria-labelledby')).toBeNull();

    state.order.set(['profile', 'locked', 'billing']);
    await fixture.whenStable();
    expect(panels[1].hidden).toBe(false);

    state.selectedValue.set('locked');
    await fixture.whenStable();
    expect(panels[0].hidden).toBe(false);
    state.locked.set(true);
    await fixture.whenStable();
    expect(panels).toHaveLength(4);
    expect(Array.from(panels).every((panel) => panel.hidden && panel.hasAttribute('inert'))).toBe(
      true,
    );
    expect(buttons().every((button) => button.disabled && button.tabIndex === -1)).toBe(true);
  });

  it('supports custom-label typeahead in both activation modes', async () => {
    const { buttons, fixture, state } = await create();
    const [profile, , billing] = buttons();
    profile.focus();
    await fixture.whenStable();
    expect(profile.getAttribute('aria-selected')).toBe('true');

    key(profile, 'i', 73);
    await vi.waitFor(() => expect(document.activeElement).toBe(billing));
    await fixture.whenStable();
    expect(state.selectedValue()).toBe('billing');
    expect(state.selectedIndex()).toBe(2);
    expect(billing.getAttribute('aria-selected')).toBe('true');

    state.activation.set('manual');
    state.selectedValue.set('profile');
    await fixture.whenStable();
    profile.focus();
    key(profile, 'i', 73);
    await vi.waitFor(() => expect(document.activeElement).toBe(billing));
    await fixture.whenStable();
    expect(state.selectedValue()).toBe('profile');
    expect(profile.getAttribute('aria-selected')).toBe('true');
    expect(billing.getAttribute('aria-selected')).toBe('false');

    key(billing, 'Enter', 13);
    await fixture.whenStable();
    expect(state.selectedValue()).toBe('billing');
    expect(state.selectedIndex()).toBe(2);
    expect(billing.getAttribute('aria-selected')).toBe('true');
  });

  it('supports vertical and RTL navigation with named tabs', async () => {
    const { buttons, fixture, state } = await create();
    const [profile, , billing] = buttons();
    state.direction.set('rtl');
    await fixture.whenStable();
    profile.focus();
    key(profile, 'ArrowLeft', 37);
    expect(document.activeElement).toBe(billing);

    state.orientation.set('vertical');
    await fixture.whenStable();
    key(billing, 'ArrowDown', 40);
    expect(document.activeElement).toBe(profile);
    expect(state.selectedValue()).toBe('profile');
  });

  it('retains content and restores focus when selection changes from inside a panel', async () => {
    const { buttons, root, fixture, state } = await create();
    state.selectedValue.set('profile');
    await fixture.whenStable();
    const draft = root.querySelector('input')!;
    draft.value = 'Edited';
    draft.focus();
    state.selectedValue.set('billing');
    await fixture.whenStable();
    expect(document.activeElement).toBe(buttons()[2]);

    state.selectedValue.set('profile');
    await fixture.whenStable();
    expect(root.querySelector('input')).toBe(draft);
    expect(draft.value).toBe('Edited');
  });

  it('uses the same daisyUI prefixes, placement and panel layout for named values', async () => {
    TestBed.configureTestingModule({
      providers: [provideDaisyUI({ prefix: 'd-', tailwindPrefix: 'tw' })],
    });
    const { buttons, panels, root, fixture, state } = await create();
    state.placement.set('bottom');
    await fixture.whenStable();
    expect(buttons()[2].classList.contains('tw:d-tab-active')).toBe(true);
    expect(buttons()[2].classList.contains('d-tab-active')).toBe(true);
    expect(root.querySelector('[role=tablist]')!.classList.contains('tw:d-tabs-lift')).toBe(true);
    expect(panels[1].parentElement?.getAttribute('data-placement')).toBe('bottom');
    expect(panels[1].classList.contains('tw:d-tab-content')).toBe(true);
  });
});
