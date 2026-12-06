const dateOnlyPattern = /^\d{4}-\d{2}-\d{2}$/;

/** Parse a calendar day at UTC noon so timezone conversion cannot shift the displayed date. */
export function parseDateOnly(value: string | null | undefined): Date | null {
  if (!value || !dateOnlyPattern.test(value)) return null;
  const date = new Date(value + 'T12:00:00Z');
  return toDateOnly(date) === value ? date : null;
}

export function toDateOnly(date: Date): string | null {
  const year = date.getUTCFullYear();
  return year >= 0 && year <= 9999 ? date.toISOString().slice(0, 10) : null;
}

export function todayDateOnly(): string {
  const now = new Date();
  const year = String(now.getFullYear()).padStart(4, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
