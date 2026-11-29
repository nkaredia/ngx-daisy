import { Menu, MenuItem } from '@angular/aria/menu';
import { OverlayContainer } from '@angular/cdk/overlay';
import {
  ChangeDetectionStrategy,
  Component,
  getDebugNode,
  signal,
  ViewEncapsulation,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DsyButton } from '@ngx-daisy/cdk/button';
import {
  DsyDropdown,
  DsyDropdownContent,
  DsyDropdownItem,
  DsyDropdownTrigger,
} from '@ngx-daisy/cdk/dropdown';

@Component({
  imports: [
    DsyButton,
    DsyDropdown,
    DsyDropdownContent,
    DsyDropdownItem,
    DsyDropdownTrigger,
    MenuItem,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <button type="button" id="outside">Outside</button>
    <dsy-dropdown
      id="record-menu"
      [kind]="kind()"
      [(opened)]="opened"
      aria-label="Record options"
      panelClass="record-menu"
    >
      <button dsyDropdownTrigger type="button">Actions</button>
      <ng-template dsyDropdownContent>
        @if (kind() === 'content') {
          <input aria-label="Name" (keydown.escape)="$event.preventDefault()" />
        } @else if (ariaItems()) {
          <button ngMenuItem type="button" value="edit" searchTerm="Edit" (click)="click('aria')">
            Edit
          </button>
        } @else {
          <button
            dsyDropdownItem
            type="button"
            (click)="click('button')"
            (triggered)="select('button')"
          >
            Edit
          </button>
          <button dsyDropdownItem type="button" disabled (click)="click('disabled')">
            Archive
          </button>
          <button
            dsyButton
            dsyDropdownItem
            type="button"
            [loading]="loading()"
            (click)="click('loading')"
          >
            Copy
          </button>
          <a
            dsyDropdownItem
            href="#record"
            label="Export"
            (click)="click('link', $event)"
            (triggered)="select('link')"
          >
            <span>Download</span>
          </a>
        }
      </ng-template>
    </dsy-dropdown>
  `,
})
class DropdownHost {
  readonly dropdown = viewChild.required(DsyDropdown);
  readonly opened = signal(false);
  readonly loading = signal(true);
  readonly ariaItems = signal(false);
  readonly kind = signal<'menu' | 'content'>('menu');
  readonly clicks: string[] = [];
  readonly selections: string[] = [];

  click(item: string, event?: Event): void {
    this.clicks.push(item);
    event?.preventDefault();
  }

  select(item: string): void {
    this.selections.push(item);
  }
}

async function create() {
  const fixture = TestBed.createComponent(DropdownHost);
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    state: fixture.componentInstance,
    trigger: root.querySelector<HTMLButtonElement>('[dsyDropdownTrigger]')!,
    outside: root.querySelector<HTMLButtonElement>('#outside')!,
    overlay: TestBed.inject(OverlayContainer).getContainerElement(),
  };
}

function key(target: Element, key: string, options?: KeyboardEventInit): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...options });
  target.dispatchEvent(event);
  return event;
}

describe('Angular Aria Dropdown portal integration', () => {
  it('uses the Aria menu context in each overlay without changing panel classes or ARIA links', async () => {
    const { fixture, state, trigger, overlay } = await create();
    state.ariaItems.set(true);
    trigger.click();
    await fixture.whenStable();
    const firstPanel = overlay.querySelector('[role=menu]')!;
    const item = firstPanel.querySelector<HTMLElement>('[role=menuitem]')!;
    const menu = getDebugNode(firstPanel)!.injector.get(Menu);
    expect(getDebugNode(item)!.injector.get(MenuItem).parent).toBe(menu);
    expect(trigger.getAttribute('aria-controls')).toBe(firstPanel.id);
    expect(firstPanel.id).toBe('record-menu');
    expect(firstPanel.getAttribute('aria-label')).toBe('Record options');
    expect(firstPanel.classList).toContain('dropdown-content');
    expect(firstPanel.classList).toContain('menu');
    expect(firstPanel.classList).toContain('record-menu');

    item.focus();
    expect(key(item, 'Escape').defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(firstPanel.isConnected).toBe(false);
    expect(document.activeElement).toBe(trigger);

    trigger.click();
    await fixture.whenStable();
    const secondPanel = overlay.querySelector('[role=menu]')!;
    const secondItem = secondPanel.querySelector('[role=menuitem]')!;
    expect(secondPanel).not.toBe(firstPanel);
    expect(getDebugNode(secondItem)!.injector.get(MenuItem).parent).toBe(
      getDebugNode(secondPanel)!.injector.get(Menu),
    );
    expect(key(secondItem, 'Enter').defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(state.clicks).toEqual(['aria']);
    expect(state.opened()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('clicks a native button and anchor once each and emits one triggered output per Enter', async () => {
    const { fixture, state, trigger, overlay } = await create();
    trigger.click();
    await fixture.whenStable();
    let items = overlay.querySelectorAll('[role=menuitem]');
    expect(document.activeElement).toBe(items[0]);
    expect(key(items[0], 'Enter', { repeat: true }).defaultPrevented).toBe(true);
    expect(state.clicks).toEqual([]);
    expect(key(items[0], 'Enter').defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(state.clicks).toEqual(['button']);
    expect(state.selections).toEqual(['button']);
    expect(state.opened()).toBe(false);
    expect(document.activeElement).toBe(trigger);

    key(trigger, 'ArrowUp');
    await fixture.whenStable();
    items = overlay.querySelectorAll('[role=menuitem]');
    expect(document.activeElement).toBe(items[3]);
    expect(key(items[3].querySelector('span')!, 'Enter').defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(state.clicks).toEqual(['button', 'link']);
    expect(state.selections).toEqual(['button', 'link']);
    expect(state.opened()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('keeps disabled and loading items out of navigation and preserves typeahead based on label', async () => {
    const { fixture, state, trigger, overlay } = await create();
    trigger.click();
    await fixture.whenStable();
    const [edit, disabled, loading, link] = overlay.querySelectorAll('[role=menuitem]');
    key(edit, 'ArrowDown', { keyCode: 40 });
    await fixture.whenStable();
    expect(document.activeElement).toBe(link);
    key(disabled, 'Enter');
    key(loading, 'Enter');
    expect(state.clicks).toEqual([]);

    key(link, 'Home', { keyCode: 36 });
    expect(document.activeElement).toBe(edit);
    key(edit, 'e', { keyCode: 69 });
    key(edit, 'x', { keyCode: 88 });
    await vi.waitFor(() => expect(document.activeElement).toBe(link));

    state.loading.set(false);
    await fixture.whenStable();
    key(link, 'ArrowUp', { keyCode: 38 });
    expect(document.activeElement).toBe(loading);
  });

  it('restores the opener on Escape and leaves focus outside on outside dismissal', async () => {
    const { fixture, state, trigger, outside, overlay } = await create();
    state.opened.set(true);
    await fixture.whenStable();
    const item = overlay.querySelector('[role=menuitem]')!;
    expect(key(item, 'Escape').defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(state.opened()).toBe(false);
    expect(overlay.querySelector('[role=menu]')).toBeNull();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(trigger);

    state.dropdown().open(false);
    await fixture.whenStable();
    expect(document.activeElement).toBe(trigger);
    outside.focus();
    await fixture.whenStable();
    expect(state.opened()).toBe(false);
    expect(document.activeElement).toBe(outside);
  });

  it('keeps custom content in a nonmodal dialog and respects prevented Escape', async () => {
    const { fixture, state, trigger, overlay } = await create();
    state.kind.set('content');
    trigger.click();
    await fixture.whenStable();
    const panel = overlay.querySelector('[role=dialog]')!;
    expect(trigger.getAttribute('aria-haspopup')).toBe('dialog');
    expect(overlay.querySelector('[role=menu]')).toBeNull();
    key(panel.querySelector('input')!, 'Escape');
    await fixture.whenStable();
    expect(state.opened()).toBe(true);
    key(panel, 'Escape');
    await fixture.whenStable();
    expect(state.opened()).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});
