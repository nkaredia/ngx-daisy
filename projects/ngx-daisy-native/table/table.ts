import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Directive,
  ElementRef,
  NO_ERRORS_SCHEMA,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
  contentChildren,
  inject,
  input,
  model,
} from '@angular/core';
import type { View } from '@nativescript/core';
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide';
import type { DsyButtonSize } from '@ngx-daisy/core/button';
import {
  defaultTableSortAnnouncement,
  nextTableSort,
  sortTableRows,
  type DsyTableSort,
} from '@ngx-daisy/core/table';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyControlIcon } from '@ngx-daisy/native/control-icon';

export interface DsyNativeTableCellContext<T> {
  readonly $implicit: T;
  readonly index: number;
  readonly column: string;
  readonly value: unknown;
  readonly accessibilityLabel: string;
}

@Directive({ selector: 'ng-template[dsyCellDef]', standalone: true })
export class DsyTableCellDef<T> {
  readonly template = inject(TemplateRef<DsyNativeTableCellContext<T>>);

  static ngTemplateContextGuard<T>(
    _definition: DsyTableCellDef<T>,
    _context: unknown,
  ): _context is DsyNativeTableCellContext<T> {
    return true;
  }
}

@Directive({ selector: '[dsyColumnDef]', standalone: true })
export class DsyTableColumnDef<T> {
  readonly key = input.required<string>({ alias: 'dsyColumnDef' });
  readonly label = input.required<string>();
  readonly width = input<number | string>('*');
  readonly sortable = input(false, { transform: booleanAttribute });
  readonly value = input<((row: T) => unknown) | null>(null);
  readonly sortValue = input<((row: T) => unknown) | null>(null);
  readonly cell = contentChild<DsyTableCellDef<T>>(DsyTableCellDef, { descendants: false });

  read(row: T): unknown {
    const read = this.value();
    return read ? read(row) : (row as Record<string, unknown> | null)?.[this.key()];
  }

  readForSort(row: T): unknown {
    const read = this.sortValue();
    return read ? read(row) : this.read(row);
  }
}

interface DataRow<T> {
  readonly row: T;
  readonly identity: unknown;
}

function columnWidth(width: number | string): string {
  const size = typeof width === 'number' ? width : Number(width);
  return Number.isFinite(size) && size > 0 ? String(size) : '*';
}

/** Data rows and optional cell templates rendered with native grids and buttons. */
@Component({
  selector: 'StackLayout[dsyTable]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  imports: [DsyButton, DsyControlIcon, NgTemplateOutlet],
  templateUrl: './table.html',
  styleUrl: './table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: { class: 'dsy-native-table', '[class]': 'classes()' },
})
export class DsyTable<T> {
  readonly dataSource = input<readonly T[]>([]);
  readonly displayedColumns = input<readonly string[] | undefined>(undefined);
  readonly trackBy = input<((index: number, row: T) => unknown) | null>(null);
  readonly size = input<DsyButtonSize>('md');
  readonly zebra = input(false, { transform: booleanAttribute });
  readonly clientSort = input(true, { transform: booleanAttribute });
  readonly sortDisabled = input(false, { transform: booleanAttribute });
  readonly sort = model<DsyTableSort>({ active: '', direction: '' });
  readonly sortAnnouncement = input<((sort: DsyTableSort, label: string) => string) | null>(
    defaultTableSortAnnouncement,
  );
  readonly emptyText = input('No results');
  readonly emptyValueLabel = input('No value');
  readonly headerClass = input('');
  readonly rowClass = input('');
  readonly cellClass = input('');
  readonly emptyClass = input('');

  private readonly host = inject<ElementRef<View>>(ElementRef).nativeElement;
  private readonly definitions = contentChildren<DsyTableColumnDef<T>>(DsyTableColumnDef, {
    descendants: false,
  });
  protected readonly columns = computed(() => {
    const byKey = new Map(this.definitions().map((column) => [column.key(), column]));
    const order = this.displayedColumns();
    return order
      ? [...new Set(order)].flatMap((key) => (byKey.has(key) ? [byKey.get(key)!] : []))
      : [...byKey.values()];
  });
  protected readonly gridColumns = computed(() =>
    this.columns()
      .map((column) => columnWidth(column.width()))
      .join(', '),
  );
  protected readonly classes = computed(() =>
    [`dsy-native-table-${this.size()}`, this.zebra() ? 'dsy-native-table-zebra' : '']
      .filter(Boolean)
      .join(' '),
  );
  protected readonly rows = computed(() => {
    const track = this.trackBy();
    const rows: DataRow<T>[] = this.dataSource().map((row, index) => ({
      row,
      identity: track ? track(index, row) : index,
    }));
    const { active, direction } = this.sort();
    if (!this.clientSort() || !direction) return rows;
    const column = this.columns().find(
      (candidate) => candidate.key() === active && candidate.sortable(),
    );
    return column ? sortTableRows(rows, direction, ({ row }) => column.readForSort(row)) : rows;
  });

  protected context(
    column: DsyTableColumnDef<T>,
    row: T,
    index: number,
  ): DsyNativeTableCellContext<T> {
    const value = column.read(row);
    const description = value == null ? this.emptyValueLabel() : String(value);
    return {
      $implicit: row,
      index,
      column: column.key(),
      value,
      accessibilityLabel: [column.label(), description].filter(Boolean).join(', '),
    };
  }

  protected direction(key: string): DsyTableSort['direction'] {
    const sort = this.sort();
    return sort.active === key ? sort.direction : '';
  }

  protected directionLabel(key: string): string {
    const direction = this.direction(key);
    return direction === 'asc' ? 'Ascending' : direction === 'desc' ? 'Descending' : '';
  }

  protected arrow(key: string) {
    const direction = this.direction(key);
    return direction === 'asc' ? ArrowUp : direction === 'desc' ? ArrowDown : ArrowUpDown;
  }

  protected activate(column: DsyTableColumnDef<T>): void {
    if (this.sortDisabled() || !column.sortable()) return;
    const change = nextTableSort(this.sort(), column.key());
    this.sort.set(change);
    const announcement = this.sortAnnouncement()?.(change, column.label()).trim();
    if (announcement) this.host.accessibilityAnnouncement?.(announcement);
  }
}
