import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
} from '@angular/core';
import { DsyTable, DsyTableColumnDef } from '@ngx-daisy/native/table';

@Component({
  selector: 'app-native-compact-table-example',
  standalone: true,
  imports: [DsyTable, DsyTableColumnDef],
  schemas: [NO_ERRORS_SCHEMA],
  template: `
    <StackLayout dsyTable [dataSource]="shelves" size="sm" zebra>
      <ng-container dsyColumnDef="shelf" label="Shelf" />
      <ng-container dsyColumnDef="location" label="Location" />
    </StackLayout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeCompactTableExample {
  protected readonly shelves = [
    { shelf: 'Returns', location: 'Aisle A' },
    { shelf: 'Priority', location: 'Aisle B' },
  ];
}
