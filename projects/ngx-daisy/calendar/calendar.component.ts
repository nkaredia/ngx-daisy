import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  inject,
  Injector,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  ViewEncapsulation,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { DSY_FIELD_CONTROL, DsyValueControl } from '@ngx-daisy/cdk/form-field';
import { DSY_DAISYUI_CONFIG, injectDaisyUIClasses } from '@ngx-daisy/cdk/config';
import { DsyDateAdapter } from './date-adapter';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';

export type DsyCalendarView = 'month' | 'year' | 'multi-year';
export interface DsyDateRange {
  readonly start: string;
  readonly end: string;
}

const YEARS_PER_PAGE = 24;
const PERIOD_COLUMNS = 4;

@Component({
  selector: 'dsy-calendar',
  standalone: true,
  imports: [LucideChevronLeft, LucideChevronRight],
  templateUrl: './calendar.component.html',
  styleUrl: './calendar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: DSY_FIELD_CONTROL, useExisting: forwardRef(() => DsyCalendar) }],
  host: { class: 'dsy-calendar', '(focusin)': 'focused.set(true)', '(focusout)': 'leave($event)' },
})
export class DsyCalendar
  extends DsyValueControl<string>
  implements FormValueControl<string | null>
{
  readonly daisy = injectDaisyUIClasses();
  // Provider parts skip daisyUI's prefix, but still receive Tailwind's namespace.
  private readonly classConfig = inject(DSY_DAISYUI_CONFIG);
  readonly parts = (...names: string[]) =>
    names
      .filter(Boolean)
      .flatMap((name) =>
        this.classConfig.tailwindPrefix
          ? [this.classConfig.tailwindPrefix + ':' + name, name]
          : [name],
      )
      .join(' ');
  readonly panelClass = input('');
  readonly dateClass = input<(date: string) => string>(() => '');
  readonly min = input<string>();
  readonly max = input<string>();
  readonly dateFilter = input<(date: string) => boolean>(() => true);
  readonly startAt = input<string>();
  readonly startView = input<DsyCalendarView>('month');
  readonly selection = input<'single' | 'range'>('single');
  readonly range = model<DsyDateRange | null>(null);
  readonly locale = input(inject(DsyDateAdapter).locale);
  readonly firstDayOfWeek = input(0, { transform: numberAttribute });
  readonly dateSelected = output<string>();
  readonly rangeSelected = output<DsyDateRange>();
  readonly monthSelected = output<string>();
  readonly yearSelected = output<string>();
  protected readonly adapter = inject(DsyDateAdapter);
  private readonly injector = inject(Injector);
  protected readonly activeDate = linkedSignal(() => {
    const value = this.selection() === 'range' ? this.activeRange()?.start : this.value();
    const start = this.startAt();
    const target = this.adapter.parse(value)
      ? value
      : this.adapter.parse(start)
        ? start
        : this.today;
    return this.clamp(target ?? this.today);
  });
  protected readonly view = linkedSignal(() => this.startView());
  protected readonly month = computed(() => this.activeDate().slice(0, 7) + '-01');
  private readonly pendingStart = linkedSignal<unknown, string | null>({
    source: () => [this.selection(), this.range()],
    computation: () => null,
  });
  private readonly activeRange = computed(() => {
    const range = this.range();
    return range &&
      this.adapter.parse(range.start) &&
      this.adapter.parse(range.end) &&
      range.start <= range.end
      ? range
      : null;
  });
  private readonly year = computed(() => this.activeDate().slice(0, 4));
  private readonly pageYear = computed(
    () => Math.floor(Number(this.year()) / YEARS_PER_PAGE) * YEARS_PER_PAGE,
  );
  private readonly periodLength = computed(() => {
    switch (this.view()) {
      case 'multi-year':
        return YEARS_PER_PAGE * 12;
      case 'year':
        return 12;
      default:
        return 1;
    }
  });
  private readonly periodStart = computed(() => {
    switch (this.view()) {
      case 'multi-year':
        return `${String(this.pageYear()).padStart(4, '0')}-01-01`;
      case 'year':
        return `${this.year()}-01-01`;
      default:
        return this.month();
    }
  });
  protected readonly periodName = computed(() => {
    switch (this.view()) {
      case 'multi-year':
        return 'years';
      case 'year':
        return 'year';
      default:
        return 'month';
    }
  });
  protected readonly title = computed(() => {
    if (this.view() === 'multi-year') {
      return `${this.yearLabel(this.pageYear())} – ${this.yearLabel(Math.min(9999, this.pageYear() + YEARS_PER_PAGE - 1))}`;
    }
    return this.adapter.format(
      this.month(),
      this.view() === 'month' ? { month: 'long', year: 'numeric' } : { year: 'numeric' },
      this.locale(),
    );
  });
  private readonly periodDates = computed(() => {
    const years = this.view() === 'multi-year';
    return Array.from({ length: years ? YEARS_PER_PAGE : 12 }, (_, index) => {
      const date = this.adapter.addMonths(this.periodStart(), index * (years ? 12 : 1));
      return this.adapter.parse(date) ? date : null;
    });
  });
  protected readonly periodRows = computed(() =>
    Array.from({ length: this.periodDates().length / PERIOD_COLUMNS }, (_, row) =>
      this.periodDates().slice(row * PERIOD_COLUMNS, (row + 1) * PERIOD_COLUMNS),
    ),
  );
  protected readonly periodTabStop = computed(() => {
    const date = this.view() === 'year' ? this.month() : `${this.year()}-01-01`;
    return this.periodEnabled(date)
      ? date
      : this.periodDates().find((period) => period && this.periodEnabled(period));
  });
  protected readonly weekdays = computed(() =>
    Array.from({ length: 7 }, (_, i) => {
      const day = (i + this.weekStart()) % 7;
      const date = this.adapter.addDays('2023-01-01', day);
      return {
        short: this.adapter.format(date, { weekday: 'short' }, this.locale()),
        long: this.adapter.format(date, { weekday: 'long' }, this.locale()),
      };
    }),
  );
  protected readonly weeks = computed(() => {
    const month = this.month();
    const first = this.adapter.parse(month)!;
    const offset = (first.getUTCDay() - this.weekStart() + 7) % 7;
    return Array.from({ length: 6 }, (_, week) =>
      Array.from({ length: 7 }, (_, day) => {
        const date = this.adapter.addDays(month, week * 7 + day - offset);
        return this.adapter.parse(date) ? date : null;
      }),
    );
  });
  private readonly tabStop = computed(() => {
    const active = this.activeDate();
    return this.enabled(active)
      ? active
      : this.weeks()
          .flat()
          .find((day) => day !== null && !this.outsideMonth(day) && this.enabled(day));
  });
  protected readonly today = this.adapter.today();
  private weekStart(): number {
    return (((Math.floor(this.firstDayOfWeek()) || 0) % 7) + 7) % 7;
  }
  enabled(date: string): boolean {
    return (
      !this.isDisabled() &&
      (!this.adapter.parse(this.min()) || date >= this.min()!) &&
      (!this.adapter.parse(this.max()) || date <= this.max()!) &&
      this.dateFilter()(date)
    );
  }
  protected selected(date: string): boolean {
    if (this.selection() === 'single') return this.value() === date;
    const pending = this.pendingStart();
    if (pending) return date === pending;
    const range = this.activeRange();
    return !!range && date >= range.start && date <= range.end;
  }
  protected rangeParts(date: string): string[] {
    if (this.selection() === 'single') return [];
    const pending = this.pendingStart();
    if (pending) return pending === date ? ['rdp-range_start'] : [];
    const range = this.activeRange();
    if (!range) return [];
    if (date === range.start && date === range.end) return ['rdp-range_start', 'rdp-range_end'];
    if (date === range.start) return ['rdp-range_start'];
    if (date === range.end) return ['rdp-range_end'];
    return date > range.start && date < range.end ? ['rdp-range_middle'] : [];
  }
  protected outsideMonth(date: string): boolean {
    return date.slice(0, 7) !== this.month().slice(0, 7);
  }
  protected label(date: string): string {
    return this.adapter.format(date, { dateStyle: 'full' }, this.locale());
  }
  protected number(date: string): number {
    return Number(date.slice(-2));
  }
  protected tabIndex(date: string): number {
    return date === this.tabStop() ? 0 : -1;
  }
  protected choose(date: string): void {
    if (!this.enabled(date) || this.readonly() || this.hidden()) return;
    this.activeDate.set(date);
    if (this.selection() === 'range') {
      const start = this.pendingStart();
      if (!start || date < start || !this.enabled(start)) {
        this.pendingStart.set(date);
        return;
      }
      const range = { start, end: date };
      this.pendingStart.set(null);
      this.range.set(range);
      this.activeDate.set(date);
      this.rangeSelected.emit(range);
      return;
    }
    this.commit(date);
    this.dateSelected.emit(date);
  }
  protected canNavigate(months: number): boolean {
    const length = this.periodLength();
    return this.periodIntersects(
      this.adapter.addMonths(this.periodStart(), months * length),
      length,
    );
  }
  protected navigate(months: number): void {
    if (!this.canNavigate(months)) return;
    const target = this.adapter.addMonths(this.activeDate(), months * this.periodLength());
    this.activeDate.set(
      this.clamp(this.adapter.parse(target) ? target : months > 0 ? '9999-12-31' : '0000-01-01'),
    );
  }
  override focus(options?: FocusOptions): void {
    const target = this.host.querySelector<HTMLElement>(
      '[data-date][tabindex="0"], [data-period][tabindex="0"]',
    );
    (target ?? this.host.querySelector<HTMLElement>('.dsy-calendar-caption:not(:disabled)'))?.focus(
      options,
    );
  }
  protected switchView(): void {
    if (this.isDisabled() || this.hidden()) return;
    this.view.set(this.view() === 'multi-year' ? 'month' : 'multi-year');
    this.focusAfterRender();
  }
  protected periodEnabled(date: string): boolean {
    return this.periodIntersects(date, this.view() === 'multi-year' ? 12 : 1);
  }
  protected periodLabel(date: string): string {
    return this.view() === 'multi-year'
      ? this.yearLabel(Number(date.slice(0, 4)))
      : this.adapter.format(date, { month: 'short' }, this.locale());
  }
  protected periodAccessibleLabel(date: string): string {
    return this.view() === 'multi-year'
      ? this.periodLabel(date)
      : this.adapter.format(date, { month: 'long', year: 'numeric' }, this.locale());
  }
  protected choosePeriod(date: string): void {
    if (!this.periodEnabled(date) || this.hidden()) return;
    if (this.view() === 'multi-year') {
      const years = Number(date.slice(0, 4)) - Number(this.year());
      this.activeDate.set(this.clamp(this.adapter.addMonths(this.activeDate(), years * 12)));
      this.view.set('year');
      this.yearSelected.emit(date);
    } else {
      const months = Number(date.slice(5, 7)) - Number(this.month().slice(5, 7));
      this.activeDate.set(this.clamp(this.adapter.addMonths(this.activeDate(), months)));
      this.view.set('month');
      this.monthSelected.emit(date);
    }
    this.focusAfterRender();
  }
  protected periodKeydown(event: KeyboardEvent, date: string): void {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      this.isDisabled()
    )
      return;
    const dates = this.periodDates();
    const index = dates.indexOf(date);
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    let delta: number;
    switch (event.key) {
      case 'ArrowLeft':
        delta = rtl ? 1 : -1;
        break;
      case 'ArrowRight':
        delta = rtl ? -1 : 1;
        break;
      case 'ArrowUp':
        delta = -PERIOD_COLUMNS;
        break;
      case 'ArrowDown':
        delta = PERIOD_COLUMNS;
        break;
      case 'Home':
        delta = -(index % PERIOD_COLUMNS);
        break;
      case 'End':
        delta = PERIOD_COLUMNS - 1 - (index % PERIOD_COLUMNS);
        break;
      case 'PageUp':
      case 'PageDown':
        event.preventDefault();
        this.navigate(event.key === 'PageUp' ? -1 : 1);
        this.focusAfterRender();
        return;
      default:
        return;
    }
    event.preventDefault();
    const next = dates[index + delta];
    if (next && this.periodEnabled(next)) {
      this.activeDate.set(this.clamp(next));
      this.focusAfterRender();
    }
  }
  private periodIntersects(start: string, months: number): boolean {
    const end = this.adapter.parse(start);
    if (!end || this.isDisabled()) return false;
    end.setUTCMonth(end.getUTCMonth() + months, 0);
    const min = this.adapter.parse(this.min());
    return (!min || end >= min) && (!this.adapter.parse(this.max()) || start <= this.max()!);
  }
  private clamp(date: string): string {
    if (this.adapter.parse(this.min()) && date < this.min()!) return this.min()!;
    if (this.adapter.parse(this.max()) && date > this.max()!) return this.max()!;
    return date;
  }
  private yearLabel(year: number): string {
    return new Intl.NumberFormat(this.locale(), { useGrouping: false }).format(year);
  }
  private focusAfterRender(): void {
    afterNextRender(() => this.focus({ preventScroll: true }), { injector: this.injector });
  }
  protected keydown(event: KeyboardEvent, date: string): void {
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.ctrlKey ||
      event.metaKey ||
      this.isDisabled()
    )
      return;
    const rtl = getComputedStyle(this.host).direction === 'rtl';
    let target: string | undefined;
    let direction = 1;
    switch (event.key) {
      case 'ArrowLeft':
        direction = rtl ? 1 : -1;
        target = this.adapter.addDays(date, direction);
        break;
      case 'ArrowRight':
        direction = rtl ? -1 : 1;
        target = this.adapter.addDays(date, direction);
        break;
      case 'ArrowUp':
        direction = -1;
        target = this.adapter.addDays(date, -7);
        break;
      case 'ArrowDown':
        target = this.adapter.addDays(date, 7);
        break;
      case 'Home':
        direction = 1;
        target = this.adapter.addDays(
          date,
          -((this.adapter.parse(date)!.getUTCDay() - this.weekStart() + 7) % 7),
        );
        break;
      case 'End':
        direction = -1;
        target = this.adapter.addDays(
          date,
          6 - ((this.adapter.parse(date)!.getUTCDay() - this.weekStart() + 7) % 7),
        );
        break;
      case 'PageUp':
        direction = -1;
        target = this.adapter.addMonths(date, event.altKey ? -12 : -1);
        break;
      case 'PageDown':
        target = this.adapter.addMonths(date, event.altKey ? 12 : 1);
        break;
      default:
        return;
    }
    event.preventDefault();
    for (let i = 0; target && i < 366; i++, target = this.adapter.addDays(target, direction)) {
      if (
        !this.adapter.parse(target) ||
        (this.adapter.parse(this.min()) && target < this.min()!) ||
        (this.adapter.parse(this.max()) && target > this.max()!)
      )
        return;
      if (this.enabled(target)) {
        this.activeDate.set(target);
        this.focusAfterRender();
        return;
      }
    }
  }
}
