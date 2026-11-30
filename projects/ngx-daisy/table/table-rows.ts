import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  Directive,
  ViewEncapsulation,
} from '@angular/core';
import {
  CdkCellOutlet,
  CdkFooterRow,
  CdkFooterRowDef,
  CdkHeaderRow,
  CdkHeaderRowDef,
  CdkNoDataRow,
  CdkRow,
  CdkRowDef,
} from '@angular/cdk/table';
import { DsyTableRow } from './table';

const rowTemplate = '<ng-container cdkCellOutlet />';

@Directive({
  selector: '[dsyHeaderRowDef]',
  inputs: [
    'columns: dsyHeaderRowDef',
    { name: 'sticky', alias: 'dsyHeaderRowDefSticky', transform: booleanAttribute },
  ],
  providers: [{ provide: CdkHeaderRowDef, useExisting: DsyHeaderRowDef }],
})
export class DsyHeaderRowDef extends CdkHeaderRowDef {}

@Directive({
  selector: '[dsyRowDef]',
  inputs: ['columns: dsyRowDefColumns', 'when: dsyRowDefWhen'],
  providers: [{ provide: CdkRowDef, useExisting: DsyRowDef }],
})
export class DsyRowDef<T> extends CdkRowDef<T> {}

@Directive({
  selector: '[dsyFooterRowDef]',
  inputs: [
    'columns: dsyFooterRowDef',
    { name: 'sticky', alias: 'dsyFooterRowDefSticky', transform: booleanAttribute },
  ],
  providers: [{ provide: CdkFooterRowDef, useExisting: DsyFooterRowDef }],
})
export class DsyFooterRowDef extends CdkFooterRowDef {}

@Directive({
  selector: 'ng-template[dsyNoDataRow]',
  providers: [{ provide: CdkNoDataRow, useExisting: DsyNoDataRow }],
})
export class DsyNoDataRow extends CdkNoDataRow {}

@Component({
  selector: 'tr[dsy-header-row]',
  exportAs: 'dsyHeaderRow',
  imports: [CdkCellOutlet],
  providers: [{ provide: CdkHeaderRow, useExisting: DsyHeaderRow }],
  template: rowTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyHeaderRow extends CdkHeaderRow {}

@Component({
  selector: 'tr[dsy-row]',
  exportAs: 'dsyRow',
  imports: [CdkCellOutlet],
  hostDirectives: [{ directive: DsyTableRow, inputs: ['hover'] }],
  providers: [{ provide: CdkRow, useExisting: DsyRow }],
  template: rowTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyRow extends CdkRow {}

@Component({
  selector: 'tr[dsy-footer-row]',
  exportAs: 'dsyFooterRow',
  imports: [CdkCellOutlet],
  providers: [{ provide: CdkFooterRow, useExisting: DsyFooterRow }],
  template: rowTemplate,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsyFooterRow extends CdkFooterRow {}
