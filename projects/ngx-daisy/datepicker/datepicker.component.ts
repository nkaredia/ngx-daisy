import { Dir, Directionality } from '@angular/cdk/bidi';
import { CdkConnectedOverlay, type ConnectedPosition } from '@angular/cdk/overlay';
import { Platform } from '@angular/cdk/platform';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  Directive,
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { transformedValue, type FormValueControl } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import {
  DsyCalendar,
  DsyDateAdapter,
  type DsyCalendarView,
  type DsyDateRange,
} from '@ngx-daisy/cdk/calendar';
import { injectDaisyUIClasses } from '@ngx-daisy/cdk/config';
import { DSY_FIELD_CONTROL, DsyValueControl } from '@ngx-daisy/cdk/form-field';
import { DsyOverlayTheme, injectDsyModalFocus } from '@ngx-daisy/cdk/overlay';
import { LucideCalendarDays } from '@lucide/angular';

type DateDraft = readonly [start: string, end: string];
type DateError = { kind: string; message: string };
type DateParseResult<T> = { value: T | null } | { error: DateError };

const datepickerImports = [
  CdkConnectedOverlay,
  Dir,
  DsyButton,
  DsyCalendar,
  DsyOverlayTheme,
  LucideCalendarDays,
];

@Directive({
  host: {
    class: 'dsy-datepicker',
    '[attr.id]': 'null',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'leaveField($event)',
  },
})
abstract class DsyDatepickerBase<T extends string | DsyDateRange> extends DsyValueControl<T> {
  private readonly adapter = inject(DsyDateAdapter);
  readonly minDate = input<string>();
  readonly maxDate = input<string>();
  readonly startAt = input<string>();
  readonly startView = input<DsyCalendarView>('month');
  readonly locale = input(this.adapter.locale);
  readonly firstDayOfWeek = input(0, { transform: numberAttribute });
  readonly dateFilter = input<(date: string) => boolean>(() => true);
  readonly inputClass = input('');
  readonly triggerClass = input('');
  readonly panelClass = input('');
  readonly monthSelected = output<string>();
  readonly yearSelected = output<string>();

  private readonly popupOpen = signal(false);
  readonly opened = this.popupOpen.asReadonly();
  private readonly injector = inject(Injector);
  private readonly platform = inject(Platform);
  private readonly modalFocus = injectDsyModalFocus();
  private readonly overlay = viewChild.required(CdkConnectedOverlay);
  private readonly textInput = viewChild.required<ElementRef<HTMLInputElement>>('textInput');
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly scope = viewChild<ElementRef<HTMLElement>>('themeScope');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly calendar = viewChild(DsyCalendar);
  private opener?: HTMLElement;
  private composing = false;

  protected abstract readonly calendarSelection: 'single' | 'range';
  protected abstract parseDates(start: string, end: string): DateParseResult<T>;
  protected readonly dateFormat = 'YYYY-MM-DD';
  protected readonly draft = transformedValue(this.value, {
    format: (value): DateDraft =>
      typeof value === 'string' ? [value, ''] : [value?.start ?? '', value?.end ?? ''],
    parse: ([start, end]: DateDraft) => this.parseDates(start.trim(), end.trim()),
  });
  override readonly errorState = computed(() => {
    const state = this.formState();
    return this.errorStateMatcher().isErrorState({
      ...state,
      invalid: state.invalid || this.draft.parseErrors().length > 0,
    });
  });
  protected readonly parseMessage = computed(() =>
    this.errorState() ? this.draft.parseErrors()[0]?.message : undefined,
  );
  protected readonly unavailable = computed(
    () => this.hidden() || this.isDisabled() || this.readonly(),
  );
  protected readonly visible = computed(() => this.opened() && !this.unavailable());
  protected readonly direction = signal(inject(Directionality).value);
  private readonly daisy = injectDaisyUIClasses();
  protected readonly inputClasses = computed(() =>
    this.daisy('input', this.errorState() ? 'input-error' : ''),
  );
  protected readonly panelId = computed(() => `${this.id()}-calendar`);
  protected readonly formatId = computed(() => `${this.id()}-format`);
  protected readonly endLabelId = computed(() => `${this.id()}-end-label`);
  protected readonly errorId = computed(() => `${this.id()}-parse-error`);
  protected readonly inputDescription = computed(() =>
    [this.formatId(), this.describedBy(), this.parseMessage() ? this.errorId() : null]
      .filter(Boolean)
      .join(' '),
  );
  protected readonly selected = computed(() => {
    const value = this.value();
    return typeof value === 'string' && !this.dateError(value) ? value : null;
  });
  protected readonly selectedRange = computed((): DsyDateRange | null => {
    const value: string | DsyDateRange | null = this.value();
    return value &&
      typeof value !== 'string' &&
      value.start <= value.end &&
      !this.dateError(value.start) &&
      !this.dateError(value.end)
      ? value
      : null;
  });
  protected readonly calendarStart = computed(() => {
    const value = this.value();
    const first = typeof value === 'string' ? value : value?.start;
    const start = this.startAt();
    const day =
      first && this.adapter.parse(first)
        ? first
        : start && this.adapter.parse(start)
          ? start
          : this.adapter.today();
    const min = this.minDate();
    const max = this.maxDate();
    if (min && this.adapter.parse(min) && day < min) return min;
    if (max && this.adapter.parse(max) && day > max) return max;
    return day;
  });
  protected readonly triggerLabel = computed(() => {
    const value = this.selected();
    const range = this.selectedRange();
    if (this.calendarSelection === 'range') {
      return range
        ? `Change date range, ${this.longDate(range.start)} to ${this.longDate(range.end)}`
        : 'Open date range calendar';
    }
    return value ? `Change date, ${this.longDate(value)}` : 'Open calendar';
  });
  protected readonly positions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
  ];

  constructor() {
    super();
    afterRenderEffect(() => {
      if (this.unavailable()) this.close();
    });
    inject(DestroyRef).onDestroy(() => this.modalFocus.deactivate(false));
  }

  open(): void {
    this.openFrom(this.trigger().nativeElement);
  }

  close(): void {
    if (!this.opened()) return;
    this.modalFocus.deactivate(!this.unavailable());
    this.popupOpen.set(false);
    this.opener = undefined;
    this.focused.set(this.host.contains(this.host.ownerDocument.activeElement));
  }

  override focus(options?: FocusOptions): void {
    this.textInput().nativeElement.focus(options);
  }

  protected update(event: Event, part: 'start' | 'end'): void {
    if (!this.composing && !this.unavailable()) {
      const text = (event.target as HTMLInputElement).value;
      const [start, end] = this.draft();
      this.draft.set(part === 'start' ? [text, end] : [start, text]);
    }
  }

  protected setComposing(composing: boolean): void {
    this.composing = composing;
  }

  protected finishComposition(event: CompositionEvent, part: 'start' | 'end'): void {
    this.setComposing(false);
    this.update(event, part);
  }

  protected leaveField(event: FocusEvent): void {
    if (!this.opened()) this.leave(event);
  }

  protected inputKeydown(event: KeyboardEvent): void {
    if (
      !event.isComposing &&
      !event.defaultPrevented &&
      event.altKey &&
      event.key === 'ArrowDown' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      !this.unavailable()
    ) {
      event.preventDefault();
      this.openFrom(event.currentTarget as HTMLElement);
    }
  }

  protected attached(): void {
    afterNextRender(
      () => {
        const panel = this.panel()?.nativeElement;
        const scope = this.scope()?.nativeElement;
        if (!this.visible() || !panel || !scope) return;
        this.modalFocus.activate(panel, {
          scope,
          backdrop: this.overlay().overlayRef.backdropElement,
          initialFocus: () => this.calendar()?.focus({ preventScroll: true }),
          restoreFocusTo: this.opener,
        });
      },
      { injector: this.injector },
    );
  }

  protected overlayKeydown(event: KeyboardEvent): void {
    if (this.modalFocus.consumeEscape(event)) this.close();
  }

  protected select(date: string): void {
    this.commitDraft([date, '']);
  }
  protected selectRange(range: DsyDateRange): void {
    this.commitDraft([range.start, range.end]);
  }
  private commitDraft(draft: DateDraft): void {
    if (this.unavailable() || !this.opened()) return;
    this.draft.set(draft);
    this.interacted.set(true);
    this.touch.emit();
    this.close();
  }

  private openFrom(opener: HTMLElement): void {
    if (this.unavailable() || this.opened() || !this.platform.isBrowser) return;
    this.direction.set(getComputedStyle(this.host).direction === 'rtl' ? 'rtl' : 'ltr');
    this.opener = opener;
    this.popupOpen.set(true);
  }

  private longDate(date: string): string {
    return this.adapter.format(date, { dateStyle: 'full' }, this.locale());
  }
  protected dateError(date: string): DateError | undefined {
    if (!this.adapter.parse(date)) {
      return { kind: 'datepickerParse', message: 'Enter a date in YYYY-MM-DD format.' };
    }
    const min = this.minDate();
    if (min && this.adapter.parse(min) && date < min) {
      return { kind: 'datepickerMin', message: `Enter a date on or after ${min}.` };
    }
    const max = this.maxDate();
    if (max && this.adapter.parse(max) && date > max) {
      return { kind: 'datepickerMax', message: `Enter a date on or before ${max}.` };
    }
    if (!this.dateFilter()(date)) {
      return { kind: 'datepickerFilter', message: 'Choose an available date.' };
    }
    return undefined;
  }
}

@Component({
  selector: 'dsy-datepicker',
  standalone: true,
  imports: datepickerImports,
  templateUrl: './datepicker.component.html',
  styleUrl: './datepicker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: DSY_FIELD_CONTROL, useExisting: forwardRef(() => DsyDatepicker) }],
})
export class DsyDatepicker
  extends DsyDatepickerBase<string>
  implements FormValueControl<string | null>
{
  protected readonly calendarSelection: 'single' | 'range' = 'single';

  protected parseDates(date: string): DateParseResult<string> {
    if (!date) return { value: null };
    const error = this.dateError(date);
    return error ? { error } : { value: date };
  }
}

/** Datepicker with two typed endpoints, sharing the calendar and popup with DsyDatepicker. */
@Component({
  selector: 'dsy-date-range-picker',
  standalone: true,
  imports: datepickerImports,
  templateUrl: './datepicker.component.html',
  styleUrl: './datepicker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: DSY_FIELD_CONTROL, useExisting: forwardRef(() => DsyDateRangePicker) }],
})
export class DsyDateRangePicker
  extends DsyDatepickerBase<DsyDateRange>
  implements FormValueControl<DsyDateRange | null>
{
  protected readonly calendarSelection: 'single' | 'range' = 'range';

  protected parseDates(start: string, end: string): DateParseResult<DsyDateRange> {
    if (!start && !end) return { value: null };
    if (!start || !end) {
      return {
        error: {
          kind: 'datepickerRangeIncomplete',
          message: 'Enter both the start and end dates.',
        },
      };
    }
    const error = this.dateError(start) ?? this.dateError(end);
    if (error) return { error };
    if (end < start) {
      return {
        error: {
          kind: 'datepickerRangeOrder',
          message: 'Enter an end date on or after the start date.',
        },
      };
    }
    return { value: { start, end } };
  }
}
