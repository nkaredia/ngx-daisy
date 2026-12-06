# Native Table

Import `DsyTable`, `DsyTableColumnDef`, and, when adding templates, `DsyTableCellDef` from `@ngx-daisy/native/table`. Apply `dsyTable` to a NativeScript `StackLayout`. Pass a readonly data array to `dataSource`. Define columns with `ng-container[dsyColumnDef]` and a readable `label`. The default value comes from the row property with the same key as the column. Add a `value` callback for derived values and a `sortValue` callback when display and sort values differ.

```html
<StackLayout dsyTable [dataSource]="shipments" [(sort)]="sort" zebra>
  <ng-container dsyColumnDef="reference" label="Reference" sortable />
  <ng-container dsyColumnDef="pieces" label="Pieces" [width]="88" sortable />
  <ng-container dsyColumnDef="state" label="State">
    <ng-template dsyCellDef let-value="value" let-name="accessibilityLabel">
      <label [text]="value" [accessibilityLabel]="name" class="font-bold"></label>
    </ng-template>
  </ng-container>
</StackLayout>
```

Columns share a fixed or equal-weight grid across header and body. Set a positive `width` for device-independent points, or use `*` for a share of the available width. `displayedColumns` optionally controls the order and which definitions appear. `size`, `zebra`, `headerClass`, `rowClass`, `cellClass`, and `emptyClass` control appearance. Use `emptyText` for an empty result and `emptyValueLabel` for a data cell awaiting a value.

A `dsyCellDef` context provides the row as `$implicit`, its visible `index`, the column ID, the resolved `value`, and the column-aware `accessibilityLabel`. A custom template owns its native content and interaction. Default cells announce the column beside the value. Reordering rows through sorting retains their Angular views. Set `trackBy` to retain identity when the application also reorders or replaces data.

Sorting uses a native button per sortable column. Each press emits one `sortChange` and advances ascending, descending, then source order. The active button exposes its direction, and a sort announcement follows activation. Set `sortAnnouncement` to localize the announcement or provide `null` to turn it off. `sortDisabled` disables all sort buttons. For server-owned ordering, set `clientSort` to false, handle `sortChange` in your application, and bind the returned page to `dataSource`.

The native and web packages share their stable comparator. Numeric values and decimal numeric strings sort together, text follows locale ordering, and missing values stay last in either direction. The native table renders each supplied row. For larger data, pass an app-managed page and put the table in the appropriate native page ScrollView. The web CDK table retains its own observables, pagination, and sticky columns.
