import type { DsyInputMaskFormatter, DsyInputMaskValueCodec } from '@ngx-daisy/core/input-mask';
import { patternMask } from '@ngx-daisy/core/input-mask/pattern';

const isoDay = /^\d{4}-\d{2}-\d{2}$/;

function parseDay(display: string): Date | null {
  if (display.length !== 10 || !isoDay.test(display)) return null;

  const date = new Date(`${display}T00:00:00.000Z`);
  // Date can carry an out-of-range day into the next month.
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === display
    ? date
    : null;
}

function formatDay(date: Date | null): string {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) return '';
  const year = date.getUTCFullYear();
  return year >= 0 && year <= 9999 ? date.toISOString().slice(0, 10) : '';
}

/** Format a date as YYYY-MM-DD. Typed values represent calendar days at UTC midnight. */
export function dateMask(): DsyInputMaskFormatter<Date | null> & {
  readonly typedValue: DsyInputMaskValueCodec<Date | null>;
} {
  return {
    ...patternMask({ pattern: '####-##-##' }),
    typedValue: { parse: parseDay, format: formatDay },
  };
}
