import { parseDateOnly } from './date-only';

type DateLabelKind = 'month' | 'date' | 'weekday' | 'dayNumber' | 'summary';
type DateLabel = (date: Date) => string;

const intlFields: Record<Exclude<DateLabelKind, 'dayNumber'>, Intl.DateTimeFormatOptions> = {
  month: { month: 'long', year: 'numeric' },
  date: { dateStyle: 'full' },
  weekday: { weekday: 'short' },
  summary: { dateStyle: 'long' },
};

const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const weekdayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type FoundationFormatter = {
  calendar: unknown;
  dateStyle: number;
  locale: unknown;
  timeZone: unknown;
  setLocalizedDateFormatFromTemplate(template: string): void;
  stringFromDate(date: unknown): string;
};

declare const NSDate: { dateWithTimeIntervalSince1970(seconds: number): unknown };
declare const NSDateFormatter: { new (): FoundationFormatter };
declare const NSCalendar: { calendarWithIdentifier(identifier: string): unknown };
declare const NSLocale: { localeWithLocaleIdentifier(identifier: string): unknown };
declare const NSTimeZone: { timeZoneForSecondsFromGMT(seconds: number): unknown };

export function resolveCalendarLocale(locale: string, fallback: string): string {
  if (typeof Intl === 'undefined')
    return typeof locale === 'string' && /^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/i.test(locale)
      ? locale
      : fallback;
  try {
    return Intl.getCanonicalLocales(locale)[0] ?? fallback;
  } catch (error) {
    if (error instanceof RangeError) return fallback;
    throw error;
  }
}

/** Foundation provides locale formatting in NativeScript runtimes without Intl. */
export function createDateLabel(kind: DateLabelKind, locale: string): DateLabel {
  if (typeof Intl !== 'undefined') {
    if (kind === 'dayNumber') {
      const formatter = new Intl.NumberFormat(locale, { useGrouping: false });
      return (date) => formatter.format(date.getUTCDate());
    }
    const formatter = new Intl.DateTimeFormat(locale, {
      ...intlFields[kind],
      calendar: 'gregory',
      timeZone: 'UTC',
    });
    return (date) => formatter.format(date);
  }

  if (typeof NSDateFormatter !== 'undefined') {
    const formatter = new NSDateFormatter();
    formatter.locale = NSLocale.localeWithLocaleIdentifier(locale);
    formatter.calendar = NSCalendar.calendarWithIdentifier('gregorian');
    formatter.timeZone = NSTimeZone.timeZoneForSecondsFromGMT(0);
    switch (kind) {
      case 'date':
        formatter.dateStyle = 4; // NSDateFormatterFullStyle
        break;
      case 'summary':
        formatter.dateStyle = 3; // NSDateFormatterLongStyle
        break;
      case 'month':
        formatter.setLocalizedDateFormatFromTemplate('MMMM y');
        break;
      case 'weekday':
        formatter.setLocalizedDateFormatFromTemplate('EEE');
        break;
      case 'dayNumber':
        formatter.setLocalizedDateFormatFromTemplate('d');
        break;
    }
    return (date) =>
      formatter.stringFromDate(NSDate.dateWithTimeIntervalSince1970(date.getTime() / 1000));
  }

  return (date) => formatInEnglish(kind, date);
}

function formatInEnglish(kind: DateLabelKind, date: Date): string {
  const weekday = weekdayNames[date.getUTCDay()];
  const month = monthNames[date.getUTCMonth()];
  const day = date.getUTCDate();
  const year = date.getUTCFullYear();
  switch (kind) {
    case 'month':
      return `${month} ${year}`;
    case 'date':
      return `${weekday}, ${month} ${day}, ${year}`;
    case 'weekday':
      return weekday.slice(0, 3);
    case 'dayNumber':
      return String(day);
    case 'summary':
      return `${month} ${day}, ${year}`;
  }
}

/** Format a canonical ISO date for display, or return null when the value is invalid. */
export function formatDateOnly(value: string | null | undefined, locale = 'en-US'): string | null {
  const date = parseDateOnly(value);
  return date ? createDateLabel('summary', resolveCalendarLocale(locale, 'en-US'))(date) : null;
}
