import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BehaviorSubject } from 'rxjs';
import { provideDaisyUI } from '@ngx-daisy/cdk/config';
import {
  CdkCellDef,
  CdkColumnDef,
  CdkRow,
  CdkRowDef,
  CdkTable,
  DsyCell,
  DsyCellDef,
  DsyColumnDef,
  DsyDataTable,
  DsyFooterCell,
  DsyFooterCellDef,
  DsyFooterRow,
  DsyFooterRowDef,
  DsyHeaderCell,
  DsyHeaderCellDef,
  DsyHeaderRow,
  DsyHeaderRowDef,
  DsyNoDataRow,
  DsyRow,
  DsyRowDef,
  DsyTable,
  DsyTextColumn,
} from '@ngx-daisy/cdk/table';

interface Contributor {
  id: number;
  name: string;
  tasks: number;
}

@Component({
  imports: [
    DsyDataTable,
    DsyColumnDef,
    DsyHeaderCellDef,
    DsyCellDef,
    DsyFooterCellDef,
    DsyHeaderCell,
    DsyCell,
    DsyFooterCell,
    DsyHeaderRowDef,
    DsyRowDef,
    DsyFooterRowDef,
    DsyHeaderRow,
    DsyRow,
    DsyFooterRow,
    DsyNoDataRow,
    DsyTextColumn,
  ],
  template: `
    <table dsy-table [dataSource]="rows" [trackBy]="trackById" size="sm" zebra fixedLayout>
      <caption>
        Contributors
      </caption>
      <colgroup>
        <col />
      </colgroup>
      <ng-container dsyColumnDef="name" sticky>
        <th dsy-header-cell *dsyHeaderCellDef>Name</th>
        <td dsy-cell *dsyCellDef="let row">{{ row.name }}</td>
        <td dsy-footer-cell *dsyFooterCellDef>Summary</td>
      </ng-container>
      <ng-container [dsyColumnDef]="'tasks'">
        <th dsy-header-cell *dsyHeaderCellDef>Tasks</th>
        <td dsy-cell *dsyCellDef="let row">{{ row.tasks }}</td>
        <td dsy-footer-cell *dsyFooterCellDef>Assigned</td>
      </ng-container>
      <dsy-text-column name="id" headerText="Contributor ID" />
      <tr dsy-header-row *dsyHeaderRowDef="columns(); sticky: true"></tr>
      <tr dsy-row class="featured" *dsyRowDef="let row; columns: columns(); when: isFeatured"></tr>
      <tr dsy-row hover *dsyRowDef="let row; columns: columns()"></tr>
      <tr dsy-footer-row *dsyFooterRowDef="footerColumns"></tr>
      <tr *dsyNoDataRow>
        <td [attr.colspan]="columns().length">No contributors</td>
      </tr>
    </table>
  `,
})
class DataTableHost {
  readonly columns = signal(['name', 'tasks', 'id']);
  readonly footerColumns = ['name', 'tasks'];
  readonly rows = new BehaviorSubject<readonly Contributor[]>([
    { id: 1, name: 'Alex', tasks: 3 },
    { id: 2, name: 'Sam', tasks: 11 },
  ]);
  readonly trackById = (_index: number, row: Contributor) => row.id;
  readonly isFeatured = (_index: number, row: Contributor) => row.tasks >= 10;
}

@Component({
  imports: [CdkTable, CdkColumnDef, CdkCellDef, CdkRowDef, CdkRow, DsyTable],
  template: `
    <table cdk-table dsyTable [dataSource]="rows" zebra>
      <ng-container cdkColumnDef="name">
        <td *cdkCellDef="let row">{{ row.name }}</td>
      </ng-container>
      <tr cdk-row *cdkRowDef="let row; columns: columns"></tr>
    </table>
  `,
})
class LegacyCdkTableHost {
  readonly rows = [{ name: 'Alex' }];
  readonly columns = ['name'];
}

describe('DsyDataTable', () => {
  it('renders native sections and CDK templates with daisyUI modifiers', async () => {
    TestBed.configureTestingModule({
      providers: [provideDaisyUI({ prefix: 'd-', tailwindPrefix: 'tw' })],
    });
    const fixture = TestBed.createComponent(DataTableHost);
    await fixture.whenStable();

    const debugTable = fixture.debugElement.query(By.directive(DsyDataTable));
    const debugRow = debugTable.query(By.directive(DsyRow));
    const table = debugTable.nativeElement as HTMLTableElement;
    expect(debugTable.injector.get(CdkTable)).toBe(debugTable.componentInstance);
    expect(debugRow.injector.get(CdkRow)).toBe(debugRow.componentInstance);
    expect(table.caption?.textContent?.trim()).toBe('Contributors');
    expect(table.querySelector('colgroup col')).not.toBeNull();
    expect(table.classList).toContain('tw:d-table-sm');
    expect(table.classList).toContain('tw:d-table-zebra');
    expect(table.classList).toContain('cdk-table-fixed-layout');
    expect(table.tHead?.rows[0].cells[0].getAttribute('role')).toBe('columnheader');
    expect(table.tHead?.rows[0].cells[0].classList).toContain('cdk-table-sticky');
    expect(table.tHead?.rows[0].cells[2].textContent?.trim()).toBe('Contributor ID');
    expect(table.tBodies[0].rows[0].cells[0].classList).toContain('cdk-column-name');
    expect(table.tBodies[0].rows[0].cells[2].textContent?.trim()).toBe('1');
    expect(table.tBodies[0].rows[0].classList).toContain('tw:d-row-hover');
    expect(table.tBodies[0].rows[1].classList).toContain('featured');
    expect(table.tFoot?.rows[0].cells[0].textContent).toBe('Summary');
  });

  it('updates streamed rows, reorders columns, and renders the empty template', async () => {
    const fixture = TestBed.createComponent(DataTableHost);
    await fixture.whenStable();

    const host = fixture.componentInstance;
    const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
    const row = table.tBodies[0].rows[0];
    host.rows.next([{ id: 1, name: 'Alex Morgan', tasks: 8 }]);
    await fixture.whenStable();
    expect(table.tBodies[0].rows[0]).toBe(row);
    expect(row.cells[0].textContent).toBe('Alex Morgan');

    host.columns.set(['tasks', 'name']);
    await fixture.whenStable();
    expect(table.tHead?.rows[0].cells[0].textContent).toBe('Tasks');
    expect(table.tBodies[0].rows[0].cells[0].textContent).toBe('8');

    host.rows.next([]);
    await fixture.whenStable();
    expect(table.tBodies[0].textContent).toContain('No contributors');
    host.rows.next([{ id: 3, name: 'Taylor', tasks: 5 }]);
    await fixture.whenStable();
    expect(table.tBodies[0].rows[0].cells[1].textContent).toBe('Taylor');
  });

  it('keeps the styling directive compatible with the original CDK selectors', async () => {
    const fixture = TestBed.createComponent(LegacyCdkTableHost);
    await fixture.whenStable();

    const table = fixture.nativeElement.querySelector('table') as HTMLTableElement;
    expect(table.classList).toContain('table-zebra');
    expect(table.tBodies[0].rows[0].cells[0].textContent).toBe('Alex');
  });
});
