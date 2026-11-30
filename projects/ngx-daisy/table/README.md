# @ngx-daisy/cdk/table

Standalone Angular table family with daisyUI styling. See the [Data Display guide](../../../docs/data-display.md) for exports, examples, behavior and customization.

## Dynamic tables

Use `DsyDataTable` on `<table dsy-table [dataSource]="rows">`. It extends Angular CDK's `CdkTable` and uses native table sections. The data source accepts a readonly array, an observable of arrays, or a CDK `DataSource`. Use `DsyTableDataSource` when the full data set is available for local sorting, filtering, and paging. Bind rows received from a server directly or expose them through an application data source.

| Angular Material markup                | ngx-daisy markup                       |
| -------------------------------------- | -------------------------------------- |
| `<table mat-table>`                    | `<table dsy-table>`                    |
| `matColumnDef`                         | `dsyColumnDef`                         |
| `mat-header-cell`, `*matHeaderCellDef` | `dsy-header-cell`, `*dsyHeaderCellDef` |
| `mat-cell`, `*matCellDef`              | `dsy-cell`, `*dsyCellDef`              |
| `mat-footer-cell`, `*matFooterCellDef` | `dsy-footer-cell`, `*dsyFooterCellDef` |
| `mat-header-row`, `*matHeaderRowDef`   | `dsy-header-row`, `*dsyHeaderRowDef`   |
| `mat-row`, `*matRowDef`                | `dsy-row`, `*dsyRowDef`                |
| `mat-footer-row`, `*matFooterRowDef`   | `dsy-footer-row`, `*dsyFooterRowDef`   |
| `*matNoDataRow`                        | `*dsyNoDataRow`                        |
| `<mat-text-column>`                    | `<dsy-text-column>`                    |

Use CDK bindings such as `trackBy`, `fixedLayout`, and `multiTemplateDataRows` on the table. Column definitions accept `sticky` and `stickyEnd`. Header and footer row definitions accept `sticky` in their structural directive expression. Cells retain CDK column class names such as `cdk-column-name`. Import the standalone declarations you use from `@ngx-daisy/cdk/table`.

For a simple field, import `DsyTextColumn` and add `<dsy-text-column name="project" />`. Include `project` in the rendered column list. Set `headerText` or `dataAccessor` when the default property name is insufficient.

## daisyUI alignment

`DsyDataTable` exposes `size`, `zebra`, `pinRows`, and `pinCols`. `DsyRow` exposes `hover`. For authored table sections, import `DsyTable` (`table[dsyTable]`) and `DsyTableRow` (`tr[dsyTableRow]`). The styling directives also compose with the original CDK declarations on a `cdk-table` host.

## Scrollable table containers

When an application wraps the table in a scrolling container, give that container `tabindex="0"`, `role="region"` and a meaningful accessible name. This enables keyboard users to reach and scroll tables even when cells contain no interactive controls. Keep the native table and caption inside it; preserve a visible focus indicator. The showcase examples demonstrate named focusable scroll regions without changing table layout or size.
