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

/** Stable mixed-value sorting with missing values last in both directions. */
export function sortTableRows<T>(
  rows: readonly T[],
  direction: DsyTableSort['direction'],
  accessor: (row: T) => unknown,
): T[] {
  if (!direction) return [...rows];
  const order = direction === 'asc' ? 1 : -1;
  return rows
    .map((row) => ({ row, key: sortKey(accessor(row)) }))
    .sort((a, b) => compareSortKeys(a.key, b.key, order))
    .map(({ row }) => row);
}

const nextDirection = { '': 'asc', asc: 'desc', desc: '' } as const;

export function nextTableSort(sort: DsyTableSort, key: string): DsyTableSort {
  return { active: key, direction: nextDirection[sort.active === key ? sort.direction : ''] };
}

export function defaultTableSortAnnouncement({ direction }: DsyTableSort, label: string): string {
  if (!direction) return 'Sorting cleared.';
  const order = direction === 'asc' ? 'ascending' : 'descending';
  return label ? `${label} sorted ${order}.` : `Sorted ${order}.`;
}
