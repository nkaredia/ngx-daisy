import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import {
  CDK_TABLE,
  CdkTable,
  DataRowOutlet,
  FooterRowOutlet,
  HeaderRowOutlet,
  NoDataRowOutlet,
  STICKY_POSITIONING_LISTENER,
} from '@angular/cdk/table';
import { DsyTable } from './table';

@Component({
  selector: 'table[dsy-table]',
  exportAs: 'dsyTable',
  imports: [HeaderRowOutlet, DataRowOutlet, NoDataRowOutlet, FooterRowOutlet],
  hostDirectives: [{ directive: DsyTable, inputs: ['size', 'zebra', 'pinRows', 'pinCols'] }],
  providers: [
    { provide: CdkTable, useExisting: DsyDataTable },
    { provide: CDK_TABLE, useExisting: DsyDataTable },
    { provide: STICKY_POSITIONING_LISTENER, useValue: null },
  ],
  template: `
    <ng-content select="caption" />
    <ng-content select="colgroup, col" />
    @if (_isServer) {
      <ng-content />
    }
    <thead role="rowgroup">
      <ng-container headerRowOutlet />
    </thead>
    <tbody role="rowgroup">
      <ng-container rowOutlet />
      <ng-container noDataRowOutlet />
    </tbody>
    <tfoot role="rowgroup">
      <ng-container footerRowOutlet />
    </tfoot>
  `,
  styleUrl: './table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyDataTable<T> extends CdkTable<T> {
  override renderRows(): void {
    super.renderRows();
    // A tracked row can keep its view while the CDK replaces its context.
    this._changeDetectorRef.markForCheck();
  }
}
