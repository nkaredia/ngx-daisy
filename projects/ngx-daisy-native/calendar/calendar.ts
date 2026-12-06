import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  LOCALE_ID,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  viewChild,
  viewChildren,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { DSY_NATIVE_FIELD } from '@ngx-daisy/native/form-field';
import type { Button } from '@nativescript/core';
import { ChevronLeft, ChevronRight } from 'lucide';
import { createDateLabel, resolveCalendarLocale } from './date-labels';
import { parseDateOnly, toDateOnly, todayDateOnly } from './date-only';

const minimumDate = '0000-01-01';
const maximumDate = '9999-12-31';
const columns = 7;
const rows = 6;

function firstOfMonth(date: string): string {
  return date.slice(0, 7) + '-01';
}

/** A seven-column native calendar with a date-only Signal Forms value. */
@Component({
  selector: 'GridLayout[dsyCalendar]',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './calendar.html',
  styleUrl: './calendar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    '[visibility]': 'hidden() ? "collapse" : "visible"',
    '[accessibilityHidden]': 'hidden()',
  },
})
export class DsyCalendar implements FormValueControl<string | null> {
  readonly value = model<string | null>(null);
  readonly minDate = input<string>();
  readonly maxDate = input<string>();
  readonly startAt = input<string>();
  readonly dateFilter = input<(date: string) => boolean>(() => true);
  readonly dateClass = input<(date: string) => string>(() => '');
  private readonly defaultLocale = inject(LOCALE_ID);
  readonly locale = input(this.defaultLocale);
  readonly firstDayOfWeek = input(0, { transform: numberAttribute });
  readonly label = input('');
  readonly description = input('');
  readonly previousMonthLabel = input('Previous month');
  readonly nextMonthLabel = input('Next month');
  readonly panelClass = input('');
  readonly navigationClass = input('');
  readonly weekdayClass = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();
  readonly dateSelected = output<string>();
  protected readonly previousIcon = ChevronLeft;
  protected readonly nextIcon = ChevronRight;

  private readonly field = inject(DSY_NATIVE_FIELD, { optional: true });
  private readonly dayButtons = viewChildren('dayButton', { read: ElementRef<Button> });
  private readonly previousButton = viewChild('previousButton', { read: ElementRef<Button> });
  private readonly nextButton = viewChild('nextButton', { read: ElementRef<Button> });
  private readonly today = todayDateOnly();
  private readonly effectiveMin = computed(() => {
    const min = this.minDate();
    return min && parseDateOnly(min) ? min : minimumDate;
  });
  private readonly effectiveMax = computed(() => {
    const max = this.maxDate();
    return max && parseDateOnly(max) ? max : maximumDate;
  });
  private readonly activeDate = computed(() => {
    const value = this.value();
    const startAt = this.startAt();
    return value && parseDateOnly(value)
      ? value
      : startAt && parseDateOnly(startAt)
        ? startAt
        : this.today;
  });
  private readonly month = linkedSignal<{ activeDate: string; min: string; max: string }, string>({
    source: () => ({
      activeDate: this.activeDate(),
      min: firstOfMonth(this.effectiveMin()),
      max: firstOfMonth(this.effectiveMax()),
    }),
    computation: ({ activeDate, min, max }, previous) => {
      const preferred =
        previous?.source.activeDate === activeDate ? previous.value : firstOfMonth(activeDate);
      if (min > max) return preferred;
      return preferred < min ? min : preferred > max ? max : preferred;
    },
  });
  private readonly weekStart = computed(() => {
    const day = this.firstDayOfWeek();
    return Number.isFinite(day) ? ((Math.trunc(day) % columns) + columns) % columns : 0;
  });
  private readonly canBrowse = computed(() => !this.disabled() && !this.hidden());
  protected readonly previousMonth = computed(() => this.adjacentMonth(-1));
  protected readonly nextMonth = computed(() => this.adjacentMonth(1));
  protected readonly accessibleLabel = computed(
    () => this.label() || this.field?.label() || 'Calendar',
  );
  protected readonly accessibleDescription = computed(
    () => this.description() || this.field?.description() || '',
  );
  private readonly formatters = computed(() => {
    const locale = resolveCalendarLocale(this.locale(), this.defaultLocale);
    return {
      month: createDateLabel('month', locale),
      date: createDateLabel('date', locale),
      weekday: createDateLabel('weekday', locale),
      dayNumber: createDateLabel('dayNumber', locale),
    };
  });
  protected readonly title = computed(() => this.formatters().month(parseDateOnly(this.month())!));
  protected readonly weekdays = computed(() => {
    const formatter = this.formatters().weekday;
    const start = this.weekStart();
    return Array.from({ length: columns }, (_, column) =>
      formatter(new Date(Date.UTC(2026, 0, 4 + ((start + column) % columns), 12))),
    );
  });
  protected readonly days = computed(() => {
    const month = this.month();
    const first = parseDateOnly(month)!;
    const offset = (first.getUTCDay() - this.weekStart() + columns) % columns;
    const selected = this.value();
    const { date: dateLabel, dayNumber } = this.formatters();
    return Array.from({ length: columns * rows }, (_, index) => {
      const day = new Date(first);
      day.setUTCDate(1 + index - offset);
      const date = toDateOnly(day);
      return {
        date,
        title: date ? dateLabel(day) : '',
        text: date ? dayNumber(day) : '',
        className: date ? this.dateClass()(date) : '',
        row: Math.floor(index / columns) + 1,
        column: index % columns,
        selected: date !== null && date === selected,
        current: date === this.today,
        outside: date !== null && firstOfMonth(date) !== month,
        disabled: date === null || !this.canChoose(date),
      };
    });
  });

  protected navigate(month: string | null): void {
    if (month && (month === this.previousMonth() || month === this.nextMonth())) {
      this.month.set(month);
    }
  }

  protected select(date: string): void {
    if (!this.canChoose(date)) return;
    this.month.set(firstOfMonth(date));
    this.value.set(date);
    this.touch.emit();
    this.dateSelected.emit(date);
  }

  focus(): void {
    if (!this.canBrowse()) return;
    const days = this.days().filter((day) => day.date !== null);
    const selected = days.findIndex((day) => day.selected && !day.disabled);
    const first = days.findIndex((day) => !day.outside && !day.disabled);
    const target = this.dayButtons()[selected >= 0 ? selected : first];
    const navigation = this.previousMonth()
      ? this.previousButton()
      : this.nextMonth()
        ? this.nextButton()
        : undefined;
    (target ?? navigation)?.nativeElement.focus();
  }

  private canChoose(date: string): boolean {
    return (
      this.canBrowse() &&
      !this.readonly() &&
      date >= this.effectiveMin() &&
      date <= this.effectiveMax() &&
      this.dateFilter()(date)
    );
  }

  private adjacentMonth(offset: number): string | null {
    if (!this.canBrowse() || this.effectiveMin() > this.effectiveMax()) return null;
    const day = parseDateOnly(this.month())!;
    day.setUTCMonth(day.getUTCMonth() + offset);
    const month = toDateOnly(day);
    return month &&
      month >= firstOfMonth(this.effectiveMin()) &&
      month <= firstOfMonth(this.effectiveMax())
      ? month
      : null;
  }
}
