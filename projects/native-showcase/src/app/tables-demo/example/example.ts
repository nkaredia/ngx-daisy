import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  input,
  signal,
} from '@angular/core';
import {
  DsyTable,
  DsyTableCellDef,
  DsyTableColumnDef,
  type DsyTableSort,
} from '@ngx-daisy/native/table';
import type { PlaygroundValues } from '../../playground/types';

type Supply = {
  readonly item: string;
  readonly available: number | string | null;
  readonly status: string;
};

@Component({
  selector: 'app-native-table-preview',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [DsyTable, DsyTableCellDef, DsyTableColumnDef],
  templateUrl: './example.html',
  styleUrl: './example.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class NativeTablePreview {
  readonly values = input<PlaygroundValues>([]);
  protected readonly order = signal<DsyTableSort>({ active: '', direction: '' });
  protected readonly rows: readonly Supply[] = [
    { item: 'Mailers', available: '12', status: 'Ready' },
    { item: 'Labels', available: 4, status: 'Low stock' },
    { item: 'Packing tape', available: 'Backorder', status: 'Ordered' },
    { item: 'Gift boxes', available: null, status: 'Counting' },
  ];
  protected readonly status = (row: Supply): string => row.status;

  protected statusClass(value: unknown): string {
    return value === 'Ready'
      ? 'bg-success text-success-content'
      : value === 'Low stock'
        ? 'bg-warning text-warning-content'
        : 'bg-base-300 text-base-content';
  }

  protected setting<T>(property: string, fallback: T): T {
    return (this.values()[0]?.[property] ?? fallback) as T;
  }
}
