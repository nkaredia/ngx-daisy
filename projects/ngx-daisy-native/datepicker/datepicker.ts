import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  LOCALE_ID,
  NO_ERRORS_SCHEMA,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { transformedValue, type FormValueControl } from '@angular/forms/signals';
import type { Button, TextField } from '@nativescript/core';
import { CalendarDays } from 'lucide';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyCalendar, parseDateOnly } from '@ngx-daisy/native/calendar';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { DSY_NATIVE_FIELD } from '@ngx-daisy/native/form-field';
import { DsyInput } from '@ngx-daisy/native/input';
import {
  DsyPopoverService,
  observeKeyboardReveal,
  type DsyPopoverRef,
} from '@ngx-daisy/native/popover';
import { DsyTheme } from '@ngx-daisy/native/theme';

/** Edit a date as YYYY-MM-DD or choose it from an anchored native Calendar. */
@Component({
  selector: 'GridLayout[dsyDatepicker]',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon, DsyCalendar, DsyInput],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './datepicker.html',
  styleUrl: './datepicker.scss',
  exportAs: 'dsyDatepicker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-datepicker',
    rows: 'auto, auto',
    columns: '*, auto',
    '[visibility]': 'hidden() ? "collapsed" : "visible"',
    '[accessibilityHidden]': 'hidden()',
  },
})
export class DsyDatepicker implements FormValueControl<string | null> {
  readonly value = model<string | null>(null);
  readonly minDate = input<string>();
  readonly maxDate = input<string>();
  readonly startAt = input<string>();
  readonly dateFilter = input<(date: string) => boolean>(() => true);
  readonly locale = input(inject(LOCALE_ID));
  readonly firstDayOfWeek = input(0, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly label = input('');
  readonly description = input('');
  readonly triggerLabel = input('Open calendar');
  readonly parseMessage = input('Enter a date in YYYY-MM-DD format.');
  readonly size = input<DsyButtonSize>('md');
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly inputClass = input('');
  readonly triggerClass = input('');
  readonly panelClass = input('');
  readonly dateSelected = output<string>();
  readonly touch = output<void>();
  protected readonly calendarIcon = CalendarDays;

  private readonly field = inject(DSY_NATIVE_FIELD, { optional: true });
  private readonly theme = inject(DsyTheme, { optional: true });
  private readonly popovers = inject(DsyPopoverService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly editor = viewChild<unknown, ElementRef<TextField>>('editor', {
    read: ElementRef,
  });
  private readonly trigger = viewChild<unknown, ElementRef<Button>>('trigger', {
    read: ElementRef,
  });
  private readonly panel = viewChild<TemplateRef<unknown>>('calendarPanel');
  private readonly popupOpen = signal(false);
  readonly opened = this.popupOpen.asReadonly();
  private readonly edited = signal(false);
  private ref?: DsyPopoverRef;
  private selectionCommitted = false;
  private stopKeyboardReveal?: () => void;
  protected readonly canEdit = computed(
    () => !this.disabled() && !this.readonly() && !this.hidden(),
  );
  protected readonly accessibleLabel = computed(
    () => this.label() || this.field?.label() || 'Date',
  );
  protected readonly parseError = computed(() => this.draft.parseErrors()[0]?.message ?? '');
  protected readonly showError = computed(
    () => (this.touched() || this.edited()) && !!this.parseError(),
  );
  protected readonly showInlineError = computed(
    () => this.showError() && this.field?.description() !== this.parseError(),
  );
  protected readonly accessibleDescription = computed(() => {
    const description = this.description() || this.field?.description() || 'Format YYYY-MM-DD';
    const error = this.showError() ? this.parseError() : '';
    return error && error !== description ? `${description}. ${error}` : description;
  });

  protected readonly draft = transformedValue(this.value, {
    format: (value) => value ?? '',
    parse: (text) => {
      const date = text.trim();
      if (!date) return { value: null };
      const error = this.dateError(date);
      return error ? { error } : { value: date };
    },
  });

  constructor() {
    effect(() => {
      if (!this.canEdit()) this.ref?.close('owner');
    });
    this.destroyRef.onDestroy(() => {
      this.stopKeyboardReveal?.();
      this.ref?.close('owner');
    });
  }

  focus(): void {
    if (!this.disabled() && !this.hidden()) this.editor()?.nativeElement.focus();
  }

  open(): void {
    const anchor = this.trigger()?.nativeElement;
    const panel = this.panel();
    if (!this.canEdit() || this.opened() || !anchor || !panel) return;

    this.selectionCommitted = false;
    this.popupOpen.set(true);
    try {
      this.editor()?.nativeElement.dismissSoftInput();
      this.ref = this.popovers.open(anchor, panel, {
        presentation: 'native',
        label: this.accessibleLabel(),
        width: 360,
        maxHeight: 480,
        align: 'end',
        panelClass: this.panelClass(),
        theme: this.theme?.theme,
      });
      this.ref.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((reason) => {
        this.ref = undefined;
        this.popupOpen.set(false);
        if (this.canEdit() && reason === 'dismiss') this.markTouched();
      });
    } catch (error) {
      this.popupOpen.set(false);
      throw error;
    }
  }

  close(): void {
    this.ref?.close();
  }

  protected edit(text: string): void {
    if (this.canEdit()) this.draft.set(text);
  }

  protected editorFocused(): void {
    const editor = this.editor()?.nativeElement;
    if (editor && this.canEdit()) this.stopKeyboardReveal ??= observeKeyboardReveal(editor);
  }

  protected select(date: string): void {
    const ref = this.ref;
    if (!ref || this.selectionCommitted || !this.canEdit() || this.dateError(date)) return;
    this.selectionCommitted = true;
    this.draft.set(date);
    this.markTouched();
    ref.close('selection');
    if (!this.destroyRef.destroyed) this.dateSelected.emit(date);
  }

  protected finishEditing(): void {
    this.stopKeyboardReveal?.();
    this.stopKeyboardReveal = undefined;
    if (this.canEdit() && !this.opened()) this.markTouched();
  }

  private markTouched(): void {
    this.edited.set(true);
    this.touch.emit();
  }

  private dateError(date: string): { kind: string; message: string } | undefined {
    if (!parseDateOnly(date)) return { kind: 'datepickerParse', message: this.parseMessage() };
    const min = this.minDate();
    if (min && parseDateOnly(min) && date < min) {
      return {
        kind: 'datepickerMin',
        message: `Enter a date on or after ${min}.`,
      };
    }
    const max = this.maxDate();
    if (max && parseDateOnly(max) && date > max) {
      return {
        kind: 'datepickerMax',
        message: `Enter a date on or before ${max}.`,
      };
    }
    if (!this.dateFilter()(date)) {
      return { kind: 'datepickerFilter', message: 'Choose an available date.' };
    }
    return undefined;
  }
}
