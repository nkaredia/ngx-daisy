import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation } from '@angular/core';
import {
  CdkCell,
  CdkCellDef,
  CdkColumnDef,
  CdkFooterCell,
  CdkFooterCellDef,
  CdkHeaderCell,
  CdkHeaderCellDef,
  CdkTextColumn,
} from '@angular/cdk/table';

@Directive({
  selector: '[dsyColumnDef]',
  inputs: ['name: dsyColumnDef'],
  providers: [{ provide: CdkColumnDef, useExisting: DsyColumnDef }],
})
export class DsyColumnDef extends CdkColumnDef {}

@Directive({
  selector: '[dsyHeaderCellDef]',
  providers: [{ provide: CdkHeaderCellDef, useExisting: DsyHeaderCellDef }],
})
export class DsyHeaderCellDef extends CdkHeaderCellDef {}

@Directive({
  selector: '[dsyCellDef]',
  providers: [{ provide: CdkCellDef, useExisting: DsyCellDef }],
})
export class DsyCellDef extends CdkCellDef {}

@Directive({
  selector: '[dsyFooterCellDef]',
  providers: [{ provide: CdkFooterCellDef, useExisting: DsyFooterCellDef }],
})
export class DsyFooterCellDef extends CdkFooterCellDef {}

@Directive({ selector: 'th[dsy-header-cell]' })
export class DsyHeaderCell extends CdkHeaderCell {}

@Directive({ selector: 'td[dsy-cell]' })
export class DsyCell extends CdkCell {}

@Directive({ selector: 'td[dsy-footer-cell]' })
export class DsyFooterCell extends CdkFooterCell {}

@Component({
  selector: 'dsy-text-column',
  imports: [DsyColumnDef, DsyHeaderCellDef, DsyCellDef, DsyHeaderCell, DsyCell],
  template: `
    <ng-container dsyColumnDef>
      <th dsy-header-cell *dsyHeaderCellDef [style.text-align]="justify">{{ headerText }}</th>
      <td dsy-cell *dsyCellDef="let row" [style.text-align]="justify">
        {{ dataAccessor(row, name) }}
      </td>
    </ng-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyTextColumn<T> extends CdkTextColumn<T> {}
