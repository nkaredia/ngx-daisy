import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  effect,
  forwardRef,
  inject,
  input,
  Injector,
  LOCALE_ID,
  numberAttribute,
  output,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { transformedValue, type FormValueControl } from '@angular/forms/signals';
import { injectDaisyUIClasses } from '@ngx-daisy/cdk/config';
import { DSY_FIELD_CONTROL, DsyValueControl } from '@ngx-daisy/cdk/form-field';
import {
  DSY_EDITABLE_COMBOBOX_POSITIONS,
  DsyOverlayTheme,
  injectDsyEditableCombobox,
} from '@ngx-daisy/cdk/overlay';
import {
  clockTimeValue,
  createClockFormat,
  LAST_CLOCK_MINUTE,
  parseClockTime,
} from './time-format';

export interface DsyAutocompleteOption {
  readonly value: string;
  readonly label?: string;
  readonly disabled?: boolean;
}

export interface DsyAutocompleteOptionContext {
  readonly $implicit: DsyAutocompleteOption;
  readonly active: boolean;
}

@Directive({ selector: 'ng-template[dsyAutocompleteOption]', standalone: true })
export class DsyAutocompleteOptionTemplate {
  readonly template = inject(TemplateRef<DsyAutocompleteOptionContext>);

  static ngTemplateContextGuard(
    _directive: DsyAutocompleteOptionTemplate,
    _context: unknown,
  ): _context is DsyAutocompleteOptionContext {
    return true;
  }
}

@Component({
  selector: 'dsy-autocomplete',
  standalone: true,
  imports: [
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    Listbox,
    Option,
    NgTemplateOutlet,
    CdkConnectedOverlay,
    DsyOverlayTheme,
  ],
  templateUrl: './autocomplete.html',
  styleUrl: './autocomplete.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: DSY_FIELD_CONTROL, useExisting: forwardRef(() => DsyAutocomplete) }],
  host: {
    class: 'dsy-autocomplete',
    '[attr.id]': 'null',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'leaveAutocomplete($event)',
  },
})
export class DsyAutocomplete
  extends DsyValueControl<string>
  implements FormValueControl<string | null>
{
  readonly options = input<readonly DsyAutocompleteOption[]>([]);
  /** Time mode accepts a clock time and offers localized time suggestions. */
  readonly mode = input<'text' | 'time'>('text');
  /** Spacing in minutes between generated time suggestions. */
  readonly interval = input(30, { transform: numberAttribute });
  readonly minTime = input('');
  readonly maxTime = input('');
  readonly locale = input(inject(LOCALE_ID));
  readonly minQueryLength = input(1, { transform: numberAttribute });
  readonly placeholder = input('');
  readonly inputClass = input('');
  readonly panelClass = input('');
  readonly emptyText = input('No suggestions found.');
  readonly optionSelected = output<string>();

  protected readonly optionTemplate = contentChild(DsyAutocompleteOptionTemplate);
  private readonly combobox = viewChild.required(Combobox);
  private readonly listbox = viewChild<Listbox<string>>(Listbox);
  private readonly connectedOverlay = viewChild(CdkConnectedOverlay);
  private readonly popupRequested = signal(false);
  private readonly composing = signal(false);
  private readonly unavailable = computed(
    () => this.hidden() || this.isDisabled() || this.readonly(),
  );
  private readonly daisy = injectDaisyUIClasses();
  private readonly injector = inject(Injector);

  private readonly timeMode = computed(() => this.mode() === 'time');
  private readonly timeFormat = computed(() => createClockFormat(this.locale()));
  private readonly timeBounds = computed(() => ({
    min: parseClockTime(this.minTime()) ?? 0,
    max: parseClockTime(this.maxTime()) ?? LAST_CLOCK_MINUTE,
  }));
  private readonly timeDraft = transformedValue(this.value, {
    format: (value) => (this.timeMode() ? this.formatTimeValue(value) : (value ?? '')),
    parse: (text) => {
      if (!this.timeMode()) return { value: this.value() };
      if (!text.trim()) return { value: null };
      const minutes = this.timeFormat().parse(text);
      if (minutes === undefined) {
        return { error: { kind: 'timeParse', message: 'Enter a valid time.' } };
      }
      const { min, max } = this.timeBounds();
      if (minutes < min || minutes > max) {
        const format = this.timeFormat().format;
        return {
          error: {
            kind: minutes < min ? 'timeMin' : 'timeMax',
            message: `Enter a time between ${format(min)} and ${format(max)}.`,
          },
        };
      }
      return { value: clockTimeValue(minutes) };
    },
  });
  override readonly errorState = computed(() => {
    const state = this.formState();
    return this.errorStateMatcher().isErrorState({
      ...state,
      invalid: state.invalid || (this.timeMode() && this.timeDraft.parseErrors().length > 0),
    });
  });
  protected readonly timeMessage = computed(() =>
    this.timeMode() && this.errorState() ? this.timeDraft.parseErrors()[0]?.message : undefined,
  );
  protected readonly timeErrorId = computed(() => `${this.id()}-time-error`);
  protected readonly inputDescription = computed(() =>
    [this.describedBy(), this.timeMessage() ? this.timeErrorId() : null].filter(Boolean).join(' '),
  );
  protected readonly text = computed(() =>
    this.timeMode() ? this.timeDraft() : (this.value() ?? ''),
  );
  private readonly query = computed(() => this.text().trim().toLowerCase());
  private readonly eligible = computed(() => {
    if (this.timeMode()) return true;
    const minimum = this.minQueryLength();
    return this.query().length >= (Number.isFinite(minimum) ? Math.max(0, Math.floor(minimum)) : 1);
  });
  protected readonly matches = computed(() => {
    if (this.timeMode()) return this.timeSuggestions();
    const query = this.query();
    return this.options().filter(
      ({ value, label }) =>
        value.toLowerCase().includes(query) || label?.toLowerCase().includes(query),
    );
  });
  private readonly timeSuggestions = computed<readonly DsyAutocompleteOption[]>(() => {
    const { min, max } = this.timeBounds();
    const options = this.options();
    const format = this.timeFormat().format;
    if (options.length > 0) {
      return options.flatMap((option) => {
        const minutes = parseClockTime(option.value);
        return minutes === undefined || minutes < min || minutes > max
          ? []
          : [{ ...option, label: option.label ?? format(minutes) }];
      });
    }
    const requestedInterval = this.interval();
    const interval =
      Number.isFinite(requestedInterval) && requestedInterval >= 1
        ? Math.floor(requestedInterval)
        : 30;
    return Array.from(
      { length: Math.max(0, Math.floor((max - min) / interval) + 1) },
      (_, index) => {
        const minutes = min + index * interval;
        return { value: clockTimeValue(minutes), label: format(minutes) };
      },
    );
  });
  private readonly showSuggestions = computed(
    () =>
      this.popupRequested() &&
      this.focused() &&
      this.eligible() &&
      !this.composing() &&
      !this.unavailable(),
  );
  protected readonly expanded = computed(() => this.showSuggestions() && this.matches().length > 0);
  protected readonly status = computed(() =>
    this.showSuggestions() && this.matches().length === 0 ? this.emptyText() : '',
  );
  protected readonly inputClasses = computed(() =>
    this.daisy('input', this.errorState() ? 'input-error' : ''),
  );
  protected readonly listboxId = computed(() => `${this.id()}-suggestions`);
  protected readonly positions = DSY_EDITABLE_COMBOBOX_POSITIONS;

  constructor() {
    super();
    effect(() => {
      if (this.timeMode()) return;
      untracked(() => {
        if (this.timeDraft.parseErrors().length) this.timeDraft.set(this.value() ?? '');
      });
    });
    injectDsyEditableCombobox({
      combobox: this.combobox,
      listbox: this.listbox,
      overlay: this.connectedOverlay,
      composing: this.composing,
      unavailable: this.unavailable,
      expanded: this.expanded,
      close: () => this.closeSuggestions(),
    });
  }

  override focus(options?: FocusOptions): void {
    this.combobox().element.focus(options);
  }

  override reset(): void {
    super.reset();
    this.composing.set(false);
    this.closeSuggestions();
  }

  protected openSuggestions(): void {
    if (!this.unavailable() && !this.composing()) this.popupRequested.set(true);
  }

  protected closeSuggestions(): void {
    this.popupRequested.set(false);
  }

  protected onExpandedChange(expanded: boolean): void {
    if (expanded) this.openSuggestions();
    else if (this.expanded()) this.closeSuggestions();
  }

  protected alignTimeSuggestions(): void {
    if (!this.timeMode()) return;
    afterNextRender(
      () => {
        const popup = this.listbox();
        const index = this.matches().findIndex(
          (option) => option.value === this.value() && !option.disabled,
        );
        if (!popup || !this.expanded() || index < 0) return;
        popup.gotoIndex(index);
        popup.scrollActiveItemIntoView({ block: 'nearest', inline: 'nearest' });
      },
      { injector: this.injector },
    );
  }

  protected updateText(text: string): void {
    if (this.unavailable() || this.composing()) return;
    if (this.timeMode()) this.timeDraft.set(text);
    else this.value.set(text);
    this.openSuggestions();
  }

  protected startComposition(): void {
    this.composing.set(true);
    this.closeSuggestions();
  }

  protected finishComposition(event: CompositionEvent): void {
    this.composing.set(false);
    this.updateText((event.target as HTMLInputElement).value);
  }

  protected leaveAutocomplete(event: FocusEvent): void {
    if (!this.host.contains(event.relatedTarget as Node)) {
      this.closeSuggestions();
      if (this.timeMode() && !this.unavailable() && !this.timeDraft.parseErrors().length) {
        const formatted = this.formatTimeValue(this.value());
        if (formatted !== this.timeDraft()) this.timeDraft.set(formatted);
      }
    }
    this.leave(event);
  }

  protected select(values: string[]): void {
    if (!this.expanded() || values.length === 0) return;
    const value = values[0];
    if (!this.matches().some((option) => option.value === value && !option.disabled)) return;
    if (this.timeMode()) this.timeDraft.set(this.formatTimeValue(value));
    else this.value.set(value);
    this.closeSuggestions();
    this.optionSelected.emit(value);
  }

  private formatTimeValue(value: string | null): string {
    const minutes = parseClockTime(value ?? '');
    return minutes === undefined ? (value ?? '') : this.timeFormat().format(minutes);
  }
}
