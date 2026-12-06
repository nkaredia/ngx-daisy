import {
  ChangeDetectionStrategy,
  Component,
  NO_ERRORS_SCHEMA,
  signal,
  viewChild,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form, readonly } from '@angular/forms/signals';
import { By } from '@angular/platform-browser';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyCalendar, formatDateOnly, parseDateOnly } from './public-api';

vi.mock('@nativescript/core', () => ({
  Color: class {},
  ImageSource: class {},
  Utils: {},
  isIOS: false,
  isAndroid: false,
}));

@Component({
  imports: [DsyCalendar, FormField],
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <GridLayout
      dsyCalendar
      [formField]="fields.date"
      minDate="2026-12-01"
      maxDate="2027-01-14"
      startAt="2026-12-01"
      [locale]="locale()"
      [firstDayOfWeek]="1"
      [dateFilter]="available"
    >
      <Label dsyCalendarFooter text="Dates shown in local time"></Label>
    </GridLayout>
  `,
})
class CalendarHost {
  readonly booking = signal<{ date: string | null }>({ date: null });
  readonly locked = signal(false);
  readonly locale = signal('en-US');
  readonly fields = form(this.booking, (path) => readonly(path.date, this.locked));
  readonly calendar = viewChild.required(DsyCalendar);
  readonly available = (date: string) => date !== '2026-12-17';
}

async function setup() {
  const fixture = TestBed.createComponent(CalendarHost);
  await fixture.whenStable();
  const buttons = () => fixture.debugElement.queryAll(By.directive(DsyButton));
  const find = (label: string) =>
    buttons().find((button) => button.nativeElement.accessibilityLabel === label)!;
  return { fixture, host: fixture.componentInstance, buttons, find };
}

it('accepts canonical calendar dates at UTC noon and rejects invalid input', () => {
  expect(parseDateOnly('2028-02-29')?.toISOString()).toBe('2028-02-29T12:00:00.000Z');
  expect(parseDateOnly('0000-01-01')?.getUTCFullYear()).toBe(0);
  for (const invalid of [
    '',
    '2027-02-29',
    '2027-2-09',
    '2027-02-30',
    '2027-04-31',
    '2027-12-01T00:00:00Z',
    '2027-12-01\n',
  ]) {
    expect(parseDateOnly(invalid)).toBeNull();
  }
});

it('renders the weekday and date layout, keeps footer content, and bounds month navigation', async () => {
  const { fixture, host, buttons, find } = await setup();
  const title = fixture.nativeElement.querySelector('.dsy-native-calendar-title');
  const weekdays = Array.from<HTMLElement>(
    fixture.nativeElement.querySelectorAll('.dsy-native-calendar-weekday'),
  );
  expect(title.text).toBe('December 2026');
  expect((weekdays[0] as HTMLElement & { text: string }).text).toBe('Mon');
  expect(
    buttons().filter((node) => node.nativeElement.classList.contains('dsy-native-calendar-day')),
  ).toHaveLength(42);
  expect(fixture.nativeElement.querySelector('[dsyCalendarFooter]').getAttribute('text')).toBe(
    'Dates shown in local time',
  );
  expect(find('Previous month').nativeElement.isEnabled).toBe(false);

  find('Next month').triggerEventHandler('tap', {});
  await fixture.whenStable();
  expect(title.text).toBe('January 2027');
  expect(find('Next month').nativeElement.isEnabled).toBe(false);
  expect(find('Friday, January 15, 2027').nativeElement.isEnabled).toBe(false);
  expect(host.booking().date).toBeNull();
  expect(host.fields.date().touched()).toBe(false);

  host.locale.set('en-');
  await fixture.whenStable();
  expect(title.text).toBe('January 2027');
});

it('selects an enabled date once, and emits deliberate same-value selection for a popup', async () => {
  const { fixture, host, find } = await setup();
  const changed = vi.fn();
  const selected = vi.fn();
  const calendar = host.calendar();
  calendar.value.subscribe(changed);
  calendar.dateSelected.subscribe(selected);
  const available = 'Wednesday, December 16, 2026';
  const filtered = 'Thursday, December 17, 2026';

  expect(find(filtered).nativeElement.isEnabled).toBe(false);
  find(filtered).triggerEventHandler('tap', {});
  expect(selected).not.toHaveBeenCalled();

  find(available).triggerEventHandler('tap', {});
  await fixture.whenStable();
  expect(host.booking().date).toBe('2026-12-16');
  expect(host.fields.date().touched()).toBe(true);
  expect(find(available).nativeElement.accessibilityState).toBe('selected');

  const focus = vi.spyOn(find(available).nativeElement, 'focus');
  calendar.focus();
  expect(focus).toHaveBeenCalledOnce();
  find(available).triggerEventHandler('tap', {});
  expect(changed).toHaveBeenCalledOnce();
  expect(selected.mock.calls).toEqual([['2026-12-16'], ['2026-12-16']]);

  host.locked.set(true);
  await fixture.whenStable();
  find('Friday, December 18, 2026').triggerEventHandler('tap', {});
  expect(host.booking().date).toBe('2026-12-16');
  expect(selected).toHaveBeenCalledTimes(2);
});

it('keeps date labels available in runtimes without Intl', () => {
  const formatter = { stringFromDate: vi.fn(() => '16 décembre 2026') };
  const formatterConstructor = vi.fn(function () {
    return formatter;
  });
  const date = { dateWithTimeIntervalSince1970: vi.fn((seconds: number) => seconds) };
  vi.stubGlobal('Intl', undefined);
  try {
    expect(formatDateOnly('2026-12-16')).toBe('December 16, 2026');

    vi.stubGlobal('NSDate', date);
    vi.stubGlobal('NSDateFormatter', formatterConstructor);
    vi.stubGlobal('NSLocale', { localeWithLocaleIdentifier: (locale: string) => locale });
    vi.stubGlobal('NSCalendar', { calendarWithIdentifier: (identifier: string) => identifier });
    vi.stubGlobal('NSTimeZone', { timeZoneForSecondsFromGMT: (offset: number) => offset });

    expect(formatDateOnly('2026-12-16', 'fr-FR')).toBe('16 décembre 2026');
    expect(formatter).toMatchObject({ calendar: 'gregorian', locale: 'fr-FR', timeZone: 0 });
    expect(date.dateWithTimeIntervalSince1970).toHaveBeenCalledWith(
      Date.UTC(2026, 11, 16, 12) / 1000,
    );
  } finally {
    vi.unstubAllGlobals();
  }
});
