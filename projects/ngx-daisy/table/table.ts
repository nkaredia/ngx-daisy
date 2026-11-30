import {
  Component,
  Directive,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  model,
  computed,
  inject,
  booleanAttribute,
  signal,
  Injector,
  afterRenderEffect,
  ElementRef,
  output,
  viewChild,
} from '@angular/core';
import { AriaDescriber, LiveAnnouncer } from '@angular/cdk/a11y';
import { injectDaisyUIClasses } from '@ngx-daisy/cdk/config';
import { DataSource, CollectionViewer } from '@angular/cdk/collections';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable } from 'rxjs';
import { LucideArrowUp, LucideArrowDown, LucideArrowUpDown } from '@lucide/angular';
export interface DsyTableSort {
  active: string;
  direction: 'asc' | 'desc' | '';
}

type SortKey = string | number | undefined;
const decimalNumber = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;

function sortKey(value: unknown): SortKey {
  if (value == null || Number.isNaN(value)) return undefined;
  if (typeof value === 'number') return value;
  if (typeof value !== 'string') return String(value);

  const trimmed = value.trim();
  if (decimalNumber.test(trimmed)) {
    const number = Number(trimmed);
    if (Math.abs(number) <= Number.MAX_SAFE_INTEGER) return number;
  }
  return value;
}

function compareSortKeys(left: SortKey, right: SortKey, direction: number): number {
  if (left === right) return 0;
  if (left === undefined) return 1;
  if (right === undefined) return -1;
  if (typeof left === 'number') {
    return (typeof right === 'number' ? left - right : -1) * direction;
  }
  if (typeof right === 'number') return direction;
  return left.localeCompare(right) * direction;
}

/** Client-side data source. Use a custom CDK DataSource for server-side paging. */
export class DsyTableDataSource<T> extends DataSource<T> {
  readonly data = signal<readonly T[]>([]);
  readonly filter = signal('');
  readonly sort = signal<DsyTableSort>({ active: '', direction: '' });
  readonly pageIndex = signal(0);
  readonly pageSize = signal(10);
  readonly filterPredicate = signal<(row: T, filter: string) => boolean>((row, filter) =>
    Object.values(row as object)
      .join(' ')
      .toLocaleLowerCase()
      .includes(filter),
  );
  readonly sortingDataAccessor = signal<
    (row: T, key: string) => string | number | null | undefined
  >((row, key) => (row as Record<string, string | number>)[key]);
  readonly filteredData = computed(() => {
    const f = this.filter().trim().toLocaleLowerCase();
    return f ? this.data().filter((row) => this.filterPredicate()(row, f)) : [...this.data()];
  });
  readonly filteredCount = computed(() => this.filteredData().length);
  readonly effectivePageSize = computed(() =>
    Number.isFinite(this.pageSize()) ? Math.max(1, Math.floor(this.pageSize()) || 1) : 1,
  );
  readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filteredCount() / this.effectivePageSize())),
  );
  readonly effectivePageIndex = computed(() =>
    Math.max(0, Math.min(this.pageCount() - 1, Math.floor(this.pageIndex()) || 0)),
  );
  readonly rows = computed(() => {
    const rows = this.filteredData();
    const { active, direction } = this.sort();
    const pageSize = this.effectivePageSize();
    const start = this.effectivePageIndex() * pageSize;
    if (!active || !direction) return rows.slice(start, start + pageSize);

    const accessor = this.sortingDataAccessor();
    const order = direction === 'asc' ? 1 : -1;
    return rows
      .map((row) => ({ row, key: sortKey(accessor(row, active)) }))
      .sort((a, b) => compareSortKeys(a.key, b.key, order))
      .slice(start, start + pageSize)
      .map(({ row }) => row);
  });
  private readonly stream: Observable<readonly T[]>;
  constructor(data: readonly T[] = [], injector: Injector = inject(Injector)) {
    super();
    this.data.set(data);
    this.stream = toObservable(this.rows, { injector });
  }
  connect(_viewer?: CollectionViewer): Observable<readonly T[]> {
    return this.stream;
  }
  disconnect() {}
}
@Directive({ selector: 'table[dsyTable]', host: { '[class]': 'classes()' } })
export class DsyTable {
  private readonly daisy = injectDaisyUIClasses();
  readonly size = input<'xs' | 'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly zebra = input(false, { transform: booleanAttribute });
  readonly pinRows = input(false, { transform: booleanAttribute });
  readonly pinCols = input(false, { transform: booleanAttribute });
  readonly classes = computed(() =>
    this.daisy(
      'table',
      { xs: 'table-xs', sm: 'table-sm', md: 'table-md', lg: 'table-lg', xl: 'table-xl' }[
        this.size()
      ],
      this.zebra() ? 'table-zebra' : '',
      this.pinRows() ? 'table-pin-rows' : '',
      this.pinCols() ? 'table-pin-cols' : '',
    ),
  );
}

const nextDirection = { '': 'asc', asc: 'desc', desc: '' } as const;

function defaultSortAnnouncement({ direction }: DsyTableSort, label: string): string {
  if (!direction) return 'Sorting cleared.';

  const order = direction === 'asc' ? 'ascending' : 'descending';
  return label ? `${label} sorted ${order}.` : `Sorted ${order}.`;
}

@Directive({ selector: '[dsySort]', exportAs: 'dsySort' })
export class DsySort {
  readonly active = model('');
  readonly direction = model<DsyTableSort['direction']>('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly sortChange = output<DsyTableSort>();
  readonly sortAnnouncement = input<((sort: DsyTableSort, label: string) => string) | null>(
    defaultSortAnnouncement,
  );
  private readonly announcer = inject(LiveAnnouncer);

  toggle(key: string, label?: string): void {
    if (this.disabled()) return;

    const current = this.active() === key ? this.direction() : '';
    const change: DsyTableSort = { active: key, direction: nextDirection[current] };
    this.direction.set(change.direction);
    this.active.set(change.active);
    this.sortChange.emit(change);

    if (label !== undefined) {
      const message = this.sortAnnouncement()?.(change, label).trim();
      if (message) void this.announcer.announce(message, 'polite');
    }
  }
}
@Component({
  selector: 'th[dsySortHeader]',
  imports: [LucideArrowUp, LucideArrowDown, LucideArrowUpDown],
  template: `<button
    #sortButton
    type="button"
    [disabled]="sort.disabled()"
    [attr.aria-label]="sortLabel().trim() || null"
    (click)="activate()"
  >
    <ng-content />
    <span aria-hidden="true">
      @if (sortDirection() === 'asc') {
        <svg lucideArrowUp size="1em"></svg>
      } @else if (sortDirection() === 'desc') {
        <svg lucideArrowDown size="1em"></svg>
      } @else {
        <svg lucideArrowUpDown size="1em"></svg>
      }
    </span>
  </button>`,
  host: { '[attr.aria-sort]': 'ariaSort()' },
  styleUrl: './table.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DsySortHeader {
  readonly sort = inject(DsySort);
  readonly key = input.required<string>({ alias: 'dsySortHeader' });
  readonly sortActionDescription = input('Sort');
  readonly sortLabel = input('');
  protected readonly sortDirection = computed(() =>
    this.sort.active() === this.key() ? this.sort.direction() : '',
  );
  protected readonly ariaSort = computed(() => {
    const direction = this.sortDirection();
    if (!direction) return null;
    return direction === 'asc' ? 'ascending' : 'descending';
  });
  private readonly sortButton = viewChild.required<ElementRef<HTMLButtonElement>>('sortButton');
  private readonly describer = inject(AriaDescriber);

  constructor() {
    afterRenderEffect((onCleanup) => {
      const button = this.sortButton().nativeElement;
      const description = this.sortActionDescription().trim();
      if (!description) return;

      this.describer.describe(button, description);
      onCleanup(() => this.describer.removeDescription(button, description));
    });
  }

  protected activate(): void {
    const button = this.sortButton().nativeElement;
    const label = this.sortLabel().trim() || button.textContent?.trim().replace(/\s+/g, ' ') || '';
    this.sort.toggle(this.key(), label);
  }
}

@Directive({ selector: 'tr[dsyTableRow]', standalone: true, host: { '[class]': 'classes()' } })
export class DsyTableRow {
  readonly hover = input(false, { transform: booleanAttribute });
  private readonly daisy = injectDaisyUIClasses();
  readonly classes = computed(() => (this.hover() ? this.daisy('row-hover') : ''));
}
