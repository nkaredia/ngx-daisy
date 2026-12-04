import { DocumentationHeader } from '../documentation/documentation-header/documentation-header';
import { DocumentationPage } from '../documentation/documentation-page/documentation-page';
import { ComponentDocumentation } from '../documentation/component-documentation';
import { componentDocumentationSections } from '../documentation/component-documentation.types';
import { documentation } from './table-documentation.code';
import { InlinePreviewShell } from '../playground/inline-preview-shell';
import { Playground } from '../playground/playground.component';
import { providePlayground } from '../playground/provide-playground';
import { playground } from './playground';
import { Component, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import {
  DsyCell,
  DsyCellDef,
  DsyColumnDef,
  DsyDataTable,
  DsyHeaderCell,
  DsyHeaderCellDef,
  DsyHeaderRow,
  DsyHeaderRowDef,
  DsyNoDataRow,
  DsyRow,
  DsyRowDef,
  DsyTableDataSource,
  DsySort,
  DsySortHeader,
} from '@ngx-daisy/cdk/table';

@Component({
  selector: 'demo-table-demo',
  providers: providePlayground(playground),
  imports: [
    DocumentationHeader,
    DocumentationPage,
    ComponentDocumentation,
    InlinePreviewShell,
    Playground,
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
    DsyNoDataRow,
    DsySort,
    DsySortHeader,
  ],
  templateUrl: './table-demo.html',
  styleUrl: './table-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TableDemo {
  readonly playground = playground;
  readonly documentation = documentation;
  readonly releaseReview = playground.inlinePreviews[0];
  readonly documentationSections = componentDocumentationSections(documentation.id, [
    { id: 'table-overview', label: 'Overview' },
    { id: 'table-start', label: 'Get started' },
    { id: 'table-playground', label: 'Playground' },
    { id: 'table-examples', label: 'Search and sort' },
  ]);
  readonly columns = ['name', 'role', 'tasks'];
  readonly source = new DsyTableDataSource([
    { name: 'Alex Morgan', role: 'Designer', tasks: 14 },
    { name: 'Taylor Kim', role: 'Engineer', tasks: 23 },
    { name: 'Sam Lee', role: 'Product lead', tasks: 9 },
    { name: 'Jordan Park', role: 'Engineer', tasks: 18 },
    { name: 'Casey Rivera', role: 'Researcher', tasks: 11 },
    { name: 'Morgan Reed', role: 'Designer', tasks: 16 },
  ]);
  constructor() {
    this.source.pageSize.set(4);
  }
  search(value: string) {
    this.source.filter.set(value);
    this.source.pageIndex.set(0);
  }
}
