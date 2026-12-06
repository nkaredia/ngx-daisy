import { Component, NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { DsyTableSort } from '@ngx-daisy/core/table';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyTable, DsyTableCellDef, DsyTableColumnDef } from './table';

vi.mock('@nativescript/core', () => ({ isIOS: false, Utils: {} }));

const supplies = [
  { item: 'Mailers', onHand: '12', state: 'Ready' },
  { item: 'Labels', onHand: 4, state: 'Low stock' },
  { item: 'Tape', onHand: 'Backorder', state: 'Ordered' },
  { item: 'Boxes', onHand: null, state: 'Counting' },
];

@Component({
  imports: [DsyTable, DsyTableCellDef, DsyTableColumnDef],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout
      dsyTable
      [dataSource]="rows()"
      [sort]="sort()"
      (sortChange)="changed($event)"
      [clientSort]="clientSort()"
      [sortDisabled]="disabled()"
      emptyText="No supplies"
    >
      <ng-container dsyColumnDef="item" label="Supply" />
      <ng-container dsyColumnDef="onHand" label="On hand" [width]="90" sortable />
      <ng-container dsyColumnDef="state" label="State">
        <ng-template dsyCellDef let-value="value" let-name="accessibilityLabel">
          <Label class="state-chip" [text]="value" [accessibilityLabel]="name"></Label>
        </ng-template>
      </ng-container>
    </StackLayout>
  `,
})
class Host {
  readonly rows = signal(supplies);
  readonly sort = signal<DsyTableSort>({ active: '', direction: '' });
  readonly clientSort = signal(true);
  readonly disabled = signal(false);
  readonly changes: DsyTableSort[] = [];
  changed(next: DsyTableSort): void {
    this.changes.push(next);
    this.sort.set(next);
  }
}

function setup() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const table = fixture.debugElement.query(By.directive(DsyTable));
  const button = table.query(By.directive(DsyButton));
  const sort = () => {
    button.triggerEventHandler('tap', {});
    fixture.detectChanges();
  };
  const order = () =>
    table
      .queryAll(By.css('.dsy-native-table-row'))
      .map(({ nativeElement }) => nativeElement.querySelector('label').accessibilityLabel);
  return { fixture, table, button, sort, order, host: fixture.componentInstance };
}

it('cycles stable mixed sorting once per activation, preserves templates, and keeps missing values last', () => {
  const { table, button, sort, order, host } = setup();
  const source = host.rows().map(({ item }) => item);
  expect(order()).toEqual(source.map((item) => `Supply, ${item}`));
  const ready = table.queryAll(By.css('.state-chip'))[0].nativeElement;
  sort();
  expect(button.nativeElement.accessibilityValue).toBe('Ascending');
  expect(order()).toEqual(['Supply, Labels', 'Supply, Mailers', 'Supply, Tape', 'Supply, Boxes']);
  expect(table.queryAll(By.css('.state-chip'))[1].nativeElement).toBe(ready);
  expect(ready.accessibilityLabel).toBe('State, Ready');
  sort();
  expect(button.nativeElement.accessibilityValue).toBe('Descending');
  expect(order()).toEqual(['Supply, Tape', 'Supply, Mailers', 'Supply, Labels', 'Supply, Boxes']);
  sort();
  expect(order()).toEqual(source.map((item) => `Supply, ${item}`));
  expect(host.rows().map(({ item }) => item)).toEqual(source);
  expect(host.changes.map(({ direction }) => direction)).toEqual(['asc', 'desc', '']);
});

it('supports app-owned ordering, disabled sort buttons and a visible empty state', () => {
  const { fixture, table, sort, order, host } = setup();
  host.clientSort.set(false);
  fixture.detectChanges();
  sort();
  expect(host.sort().direction).toBe('asc');
  expect(order()[0]).toBe('Supply, Mailers');
  host.disabled.set(true);
  fixture.detectChanges();
  sort();
  expect(host.changes).toHaveLength(1);
  host.rows.set([]);
  fixture.detectChanges();
  expect(order()).toHaveLength(0);
  expect(table.query(By.css('.dsy-native-table-empty')).nativeElement.text).toBe('No supplies');
});
