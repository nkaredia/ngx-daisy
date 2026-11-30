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
  ElementRef,
  forwardRef,
  inject,
  Injector,
  input,
  numberAttribute,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { transformedValue, type FormValueControl } from '@angular/forms/signals';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyCalendar, DsyDateAdapter } from '@ngx-daisy/cdk/calendar';
import { injectDaisyUIClasses } from '@ngx-daisy/cdk/config';
import { DSY_FIELD_CONTROL, DsyValueControl } from '@ngx-daisy/cdk/form-field';
import { DsyOverlayTheme, injectDsyModalFocus } from '@ngx-daisy/cdk/overlay';
import { LucideCalendarDays } from '@lucide/angular';

@Component({
  selector: 'dsy-datepicker',
  standalone: true,
  imports: [CdkConnectedOverlay, Dir, DsyButton, DsyCalendar, DsyOverlayTheme, LucideCalendarDays],
  templateUrl: './datepicker.component.html',
  styleUrl: './datepicker.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: DSY_FIELD_CONTROL, useExisting: forwardRef(() => DsyDatepicker) }],
  host: {
    class: 'dsy-datepicker',
    '[attr.id]': 'null',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'leaveField($event)',
  },
})
export class DsyDatepicker
  extends DsyValueControl<string>
  implements FormValueControl<string | null>
{
  private readonly adapter = inject(DsyDateAdapter);
  readonly minDate = input<string>();
  readonly maxDate = input<string>();
  readonly startAt = input<string>();
  readonly locale = input(this.adapter.locale);
  readonly firstDayOfWeek = input(0, { transform: numberAttribute });
  readonly dateFilter = input<(date: string) => boolean>(() => true);
  readonly inputClass = input('');
  readonly triggerClass = input('');
  readonly panelClass = input('');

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

  protected readonly dateFormat = 'YYYY-MM-DD';
  protected readonly draft = transformedValue(this.value, {
    format: (date) => date ?? '',
    parse: (text: string) => {
      const date = text.trim();
      if (!date) return { value: null };
      if (!this.adapter.parse(date)) {
        return {
          error: { kind: 'datepickerParse', message: 'Enter a date in YYYY-MM-DD format.' },
        };
      }
      const error = this.dateError(date);
      return error ? { error } : { value: date };
    },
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
  protected readonly errorId = computed(() => `${this.id()}-parse-error`);
  protected readonly inputDescription = computed(() =>
    [this.formatId(), this.describedBy(), this.parseMessage() ? this.errorId() : null]
      .filter(Boolean)
      .join(' '),
  );
  protected readonly selected = computed(() => {
    const value = this.value();
    return value && this.adapter.parse(value) && !this.dateError(value) ? value : null;
  });
  protected readonly calendarStart = computed(() => {
    const value = this.value();
    const start = this.startAt();
    const day =
      value && this.adapter.parse(value)
        ? value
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
    return value
      ? `Change date, ${this.adapter.format(value, { dateStyle: 'full' }, this.locale())}`
      : 'Open calendar';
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

  protected update(event: Event): void {
    if (!this.composing && !this.unavailable()) {
      this.draft.set((event.target as HTMLInputElement).value);
    }
  }

  protected setComposing(composing: boolean): void {
    this.composing = composing;
  }

  protected finishComposition(event: CompositionEvent): void {
    this.setComposing(false);
    this.update(event);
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
      this.openFrom(this.textInput().nativeElement);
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
    if (this.unavailable() || !this.opened()) return;
    this.draft.set(date);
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

  private dateError(date: string): { kind: string; message: string } | undefined {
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
