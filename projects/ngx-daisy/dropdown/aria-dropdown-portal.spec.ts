import { Menu, MenuItem } from '@angular/aria/menu';
import { OverlayContainer } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  getDebugNode,
  signal,
  ViewEncapsulation,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DsyDropdown, DsyDropdownContent, DsyDropdownTrigger } from '@ngx-daisy/cdk/dropdown';

// Exercise the existing CDK portal and overlay lifecycle with a caller-declared menu template.
@Component({
  imports: [DsyDropdown, DsyDropdownContent, DsyDropdownTrigger, Menu, MenuItem, NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <button type="button" id="outside">Outside</button>
    <ng-template #commands>
      <button ngMenuItem type="button" value="edit" searchTerm="Edit">Edit</button>
      <button ngMenuItem type="button" value="archive" [disabled]="true" [attr.disabled]="''">
        Archive
      </button>
      <button
        ngMenuItem
        type="button"
        value="export"
        searchTerm="Export"
        (click)="nativeClicks = nativeClicks + 1"
      >
        Export
      </button>
    </ng-template>
    <dsy-dropdown kind="content" [(opened)]="opened" aria-label="Record options">
      <button dsyDropdownTrigger type="button">Actions</button>
      <ng-template dsyDropdownContent>
        <div ngMenu [softDisabled]="false" aria-label="Commands" (itemSelected)="select($event)">
          <ng-container [ngTemplateOutlet]="commands" ngTemplateOutletInjector="outlet" />
        </div>
      </ng-template>
    </dsy-dropdown>
  `,
})
class DropdownPortalProbe {
  readonly opened = signal(false);
  readonly selections: string[] = [];
  nativeClicks = 0;

  select(command: string | undefined): void {
    if (command !== undefined) this.selections.push(command);
  }
}

async function create() {
  const fixture = TestBed.createComponent(DropdownPortalProbe);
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

function key(target: Element, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

describe('Angular Aria Dropdown portal integration', () => {
  it('inherits the rendered menu injector across repeated portal attachments', async () => {
    const { fixture, trigger, overlay } = await create();

    trigger.click();
    await fixture.whenStable();
    const firstMenu = overlay.querySelector('[role=menu]')!;
    const menu = getDebugNode(firstMenu)!.injector.get(Menu);
    const item = firstMenu.querySelector('[role=menuitem]')!;
    expect(getDebugNode(item)!.injector.get(MenuItem).parent).toBe(menu);
    expect(trigger.getAttribute('aria-controls')).toBe(overlay.querySelector('[role=dialog]')!.id);

    key(trigger, 'Escape');
    await fixture.whenStable();
    expect(firstMenu.isConnected).toBe(false);
    expect(document.activeElement).toBe(trigger);

    trigger.click();
    await fixture.whenStable();
    const nextMenu = overlay.querySelector('[role=menu]')!;
    const nextItem = nextMenu.querySelector('[role=menuitem]')!;
    expect(nextMenu).not.toBe(firstMenu);
    expect(getDebugNode(nextItem)!.injector.get(MenuItem).parent).toBe(
      getDebugNode(nextMenu)!.injector.get(Menu),
    );
  });

  it('navigates mounted items and emits one selection for keyboard activation', async () => {
    const { fixture, state, trigger, overlay } = await create();
    trigger.click();
    await fixture.whenStable();
    const [edit, archive, exportItem] =
      overlay.querySelectorAll<HTMLButtonElement>('[role=menuitem]');
    edit.focus();
    expect(archive.getAttribute('aria-disabled')).toBe('true');
    archive.click();
    expect(state.selections).toEqual([]);

    key(edit, 'ArrowDown');
    await fixture.whenStable();
    expect(document.activeElement).toBe(exportItem);

    expect(key(exportItem, 'Enter').defaultPrevented).toBe(true);
    expect(state.selections).toEqual(['export']);
    // A native action or link needs an explicit activation bridge for Aria's keyboard selection.
    expect(state.nativeClicks).toBe(0);
    exportItem.click();
    expect(state.selections).toEqual(['export', 'export']);
    expect(state.nativeClicks).toBe(1);
  });

  it('consumes Escape inside the Aria menu before the generic content panel can close', async () => {
    const { fixture, state, trigger, overlay } = await create();
    trigger.click();
    await fixture.whenStable();
    const item = overlay.querySelector<HTMLElement>('[role=menuitem]')!;
    item.focus();

    expect(key(item, 'Escape').defaultPrevented).toBe(true);
    await fixture.whenStable();
    expect(state.opened()).toBe(true);
  });

  it('synchronizes external open state and dismisses on outside focus', async () => {
    const { fixture, state, trigger, outside, overlay } = await create();
    state.opened.set(true);
    await fixture.whenStable();
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(overlay.querySelector('[role=menu]')).not.toBeNull();

    outside.focus();
    await fixture.whenStable();
    expect(state.opened()).toBe(false);
    expect(overlay.querySelector('[role=menu]')).toBeNull();
    expect(document.activeElement).toBe(outside);
  });
});
