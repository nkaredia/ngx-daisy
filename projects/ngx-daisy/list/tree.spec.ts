import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideDaisyUI } from '@ngx-daisy/cdk/config';
import { DsyList, DsyListRow } from './list';
import { DsyTree, DsyTreeGroup, DsyTreeItem } from './tree';

@Component({
  imports: [DsyList, DsyListRow, DsyTree, DsyTreeGroup, DsyTreeItem],
  template: `
    <ul dsyList aria-label="Recent files">
      <li dsyListRow>Plain list item</li>
    </ul>
    <ul
      dsyList
      dsyTree
      #tree="dsyTree"
      aria-label="Project files"
      [multi]="multi()"
      [(value)]="selected"
      [disabled]="disabled()"
      indent="2rem"
    >
      <li
        dsyTreeItem
        #folder="dsyTreeItem"
        [parent]="tree"
        value="planning"
        label="Planning"
        [selectable]="false"
      >
        <div dsyListRow>Planning</div>
        <ul dsyList role="group">
          <ng-template dsyTreeGroup [ownedBy]="folder" #group="dsyTreeGroup">
            <li dsyTreeItem [parent]="group" value="notes" label="Interview notes">
              <div dsyListRow>Interview notes</div>
            </li>
            <li dsyTreeItem [parent]="group" value="private" label="Private notes" disabled>
              <div dsyListRow>Private notes</div>
            </li>
          </ng-template>
        </ul>
      </li>
      <li dsyTreeItem [parent]="tree" value="handoff" label="Handoff checklist">
        <div dsyListRow>Handoff checklist</div>
      </li>
    </ul>
  `,
})
class TreeHost {
  readonly disabled = signal(false);
  readonly multi = signal(false);
  readonly selected = signal<string[]>([]);
}

function press(element: HTMLElement, key: string): void {
  element.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
}

describe('Tree behavior for DsyList', () => {
  it('keeps passive lists and prefixed row styles while adding hierarchical navigation', async () => {
    TestBed.configureTestingModule({
      providers: [provideDaisyUI({ prefix: 'd-', tailwindPrefix: 'tw' })],
    });
    const fixture = TestBed.createComponent(TreeHost);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const list = root.querySelector('ul[aria-label="Recent files"]')!;
    const tree = root.querySelector<HTMLElement>('[role="tree"]')!;
    const folder = tree.querySelector<HTMLElement>('[aria-label="Planning"]')!;

    expect(list.getAttribute('role')).toBeNull();
    expect(tree.classList.contains('tw:d-list')).toBe(true);
    expect(folder.querySelector('div')!.classList.contains('tw:d-list-row')).toBe(true);
    expect(tree.style.getPropertyValue('--dsy-tree-indent')).toBe('2rem');
    expect(folder.getAttribute('aria-expanded')).toBe('false');
    expect(tree.querySelector('[aria-label="Interview notes"]')).toBeNull();

    folder.focus();
    press(folder, 'ArrowRight');
    await fixture.whenStable();
    expect(folder.getAttribute('aria-expanded')).toBe('true');
    const child = tree.querySelector<HTMLElement>('[aria-label="Interview notes"]')!;
    expect(child.getAttribute('aria-level')).toBe('2');

    press(folder, 'ArrowRight');
    await fixture.whenStable();
    expect(document.activeElement).toBe(child);
    press(child, 'Enter');
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual(['notes']);

    press(child, 'ArrowLeft');
    await fixture.whenStable();
    expect(document.activeElement).toBe(folder);
    press(folder, 'ArrowLeft');
    await fixture.whenStable();
    expect(folder.getAttribute('aria-expanded')).toBe('false');
    expect(tree.querySelector('[aria-label="Interview notes"]')).toBeNull();
    expect(fixture.componentInstance.selected()).toEqual(['notes']);
  });

  it('respects disabled items and supports selecting multiple leaves', async () => {
    const fixture = TestBed.createComponent(TreeHost);
    fixture.componentInstance.multi.set(true);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const tree = root.querySelector<HTMLElement>('[role="tree"]')!;
    const folder = tree.querySelector<HTMLElement>('[aria-label="Planning"]')!;
    const handoff = tree.querySelector<HTMLElement>('[aria-label="Handoff checklist"]')!;
    folder.click();
    await fixture.whenStable();
    const notes = tree.querySelector<HTMLElement>('[aria-label="Interview notes"]')!;
    const privateNotes = tree.querySelector<HTMLElement>('[aria-label="Private notes"]')!;
    expect(tree.getAttribute('aria-multiselectable')).toBe('true');
    expect(privateNotes.getAttribute('aria-disabled')).toBe('true');
    privateNotes.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual([]);

    notes.click();
    handoff.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual(['notes', 'handoff']);

    fixture.componentInstance.disabled.set(true);
    await fixture.whenStable();
    handoff.click();
    folder.click();
    await fixture.whenStable();
    expect(fixture.componentInstance.selected()).toEqual(['notes', 'handoff']);
    expect(folder.getAttribute('aria-expanded')).toBe('true');
  });
});
