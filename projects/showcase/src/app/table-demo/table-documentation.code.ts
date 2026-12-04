import type { ComponentDocumentationContent } from '../documentation/component-documentation.types';

export const documentation = {
  id: 'table',
  entryPoint: '@ngx-daisy/cdk/table',
  summary: 'Render dynamic CDK tables with daisyUI styling, sorting, and client-side data helpers.',
  usage: [
    'Use a caption, semantic headings and appropriate columns. Put wide tables in an application-owned scrolling container; pinned rows and columns require suitable height and overflow.',
  ],
  angular: [
    'Use DsyDataTable and column, cell, and row definitions for dynamic collections. DsyTableDataSource supports signal-based local filtering, sorting, and paging. For server queries, pass the returned rows or an application data source. Use DsyTable for authored table markup or alongside the original CDK declarations.',
  ],
  styling: [
    'Appearance follows the active daisyUI theme. Use application utilities for spacing, layout and responsive sizing; keep disabled, hidden and inert safeguards. Match the library prefix provider to the CSS prefix configuration.',
    'Apply size, zebra and pinned-row/column options to the table. Set overflow and available height on an application container; responsive column decisions remain application-owned.',
  ],
  accessibility: [
    'Use readable column names and a sortActionDescription such as “Sort by name.” The active header exposes aria-sort and the table announces each user-initiated change. Customize or disable those announcements with sortAnnouncement.',
  ],
  apiNotes: [
    {
      name: 'DsyDataTable',
      description:
        'Use table[dsy-table] with a readonly array, observable, or CDK DataSource. Use trackBy for stable row identities, fixedLayout for fixed column widths, and multiTemplateDataRows for multiple rows per item.',
    },
    {
      name: 'DsyTableDataSource',
      description:
        'Construct in an Angular injection context. The source sorts numbers and numeric strings together, compares text by locale, and keeps missing values last.',
    },
    {
      name: 'DsySort / DsySortHeader',
      description:
        'Bind (sortChange) to the data source or a server query. Each action emits one active/direction pair. Bind active and direction to restore sorting from application state.',
    },
  ],
  files: [
    {
      path: 'table-example.ts',
      language: 'typescript',
      content: `import { Component } from '@angular/core';
import {
  DsyDataTable,
  DsyColumnDef,
  DsyHeaderCellDef,
  DsyCellDef,
  DsyHeaderCell,
  DsyCell,
  DsyHeaderRowDef,
  DsyRowDef,
  DsyHeaderRow,
  DsyRow,
} from '@ngx-daisy/cdk/table';

@Component({
  selector: 'app-table-example',
  imports: [
    DsyDataTable, DsyColumnDef, DsyHeaderCellDef, DsyCellDef,
    DsyHeaderCell, DsyCell, DsyHeaderRowDef, DsyRowDef, DsyHeaderRow, DsyRow,
  ],
  template: \`
    <table dsy-table [dataSource]="rows" zebra>
      <caption>Project workload</caption>
      <ng-container dsyColumnDef="project">
        <th dsy-header-cell *dsyHeaderCellDef>Project</th>
        <td dsy-cell *dsyCellDef="let row">{{ row.project }}</td>
      </ng-container>
      <ng-container dsyColumnDef="tasks">
        <th dsy-header-cell *dsyHeaderCellDef>Tasks</th>
        <td dsy-cell *dsyCellDef="let row">{{ row.tasks }}</td>
      </ng-container>
      <tr dsy-header-row *dsyHeaderRowDef="columns"></tr>
      <tr dsy-row *dsyRowDef="let row; columns: columns"></tr>
    </table>
  \`,
})
export class TableUsageExample {
  readonly columns = ['project', 'tasks'];
  readonly rows = [{ project: 'Website', tasks: 12 }];
}
`,
    },
  ],
} satisfies ComponentDocumentationContent;
