import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { LucideChevronDown } from '@lucide/angular';
import { injectDaisyUIClasses } from '@ngx-daisy/cdk/config';
import { DSY_FIELD_CONTROL, DsyValueControl } from '@ngx-daisy/cdk/form-field';
import {
  DSY_EDITABLE_COMBOBOX_POSITIONS,
  DsyOverlayTheme,
  injectDsyEditableCombobox,
} from '@ngx-daisy/cdk/overlay';

export interface DsySearchableSelectOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

@Component({
  selector: 'dsy-searchable-select',
  standalone: true,
  imports: [
    Combobox,
    ComboboxPopup,
    ComboboxWidget,
    Listbox,
    Option,
    CdkConnectedOverlay,
    DsyOverlayTheme,
    LucideChevronDown,
  ],
  templateUrl: './searchable-select.html',
  styleUrl: './searchable-select.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: DSY_FIELD_CONTROL, useExisting: forwardRef(() => DsySearchableSelect) }],
  host: {
    class: 'dsy-searchable-select',
    '[attr.id]': 'null',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'leaveSelect($event)',
  },
})
export class DsySearchableSelect
  extends DsyValueControl<string>
  implements FormValueControl<string | null>
{
  readonly options = input<readonly DsySearchableSelectOption[]>([]);
  readonly placeholder = input('');
  readonly inputClass = input('');
  readonly panelClass = input('');
  readonly emptyText = input('No matching options.');
  readonly optionSelected = output<string>();

  private readonly combobox = viewChild.required(Combobox);
  private readonly listbox = viewChild<Listbox<string>>(Listbox);
  private readonly connectedOverlay = viewChild(CdkConnectedOverlay);
  private readonly optionViews = viewChildren<Option<string>>(Option);
  private readonly popupRequested = signal(false);
  private readonly composing = signal(false);
  private readonly unavailable = computed(
    () => this.hidden() || this.isDisabled() || this.readonly(),
  );
  private readonly daisy = injectDaisyUIClasses();

  private readonly draft = linkedSignal({
    source: this.value,
    computation: (): string | null => null,
  });
  private readonly selectedOption = computed(() => {
    const value = this.value();
    return this.options().find((option) => option.value === value);
  });
  protected readonly text = computed(() => this.draft() ?? this.selectedOption()?.label ?? '');
  protected readonly matches = computed(() => {
    const query = this.draft()?.trim().toLowerCase();
    const options = this.options();
    return query ? options.filter((option) => option.label.toLowerCase().includes(query)) : options;
  });
  protected readonly selectedValues = computed(() => {
    const value = this.value();
    return value !== null && this.matches().some((option) => option.value === value) ? [value] : [];
  });
  private readonly showOptions = computed(
    () => this.popupRequested() && this.focused() && !this.composing() && !this.unavailable(),
  );
  protected readonly expanded = computed(() => this.showOptions() && this.matches().length > 0);
  protected readonly status = computed(() =>
    this.showOptions() && this.matches().length === 0 ? this.emptyText() : '',
  );
  protected readonly inputClasses = computed(() =>
    this.daisy('input', this.errorState() ? 'input-error' : ''),
  );
  protected readonly listboxId = computed(() => `${this.id()}-options`);
  protected readonly positions = DSY_EDITABLE_COMBOBOX_POSITIONS;

  constructor() {
    super();
    injectDsyEditableCombobox({
      combobox: this.combobox,
      listbox: this.listbox,
      overlay: this.connectedOverlay,
      composing: this.composing,
      unavailable: this.unavailable,
      expanded: this.expanded,
      close: () => this.closeOptions(),
    });
    afterRenderEffect({
      write: () => {
        if (this.composing()) return;
        // An edit and dismissal can happen before the bound display value changes.
        const value = this.combobox().value;
        const text = this.text();
        if (value() !== text) value.set(text);
      },
    });
  }

  override focus(options?: FocusOptions): void {
    this.combobox().element.focus(options);
  }

  override reset(): void {
    super.reset();
    this.closeOptions();
  }

  protected openFromField(field: HTMLInputElement): void {
    if (this.unavailable() || this.composing()) return;
    this.popupRequested.set(true);
    if (this.draft() === null && this.selectedOption()) field.select();
  }

  protected closeOptions(): void {
    this.popupRequested.set(false);
    this.draft.set(null);
    this.composing.set(false);
  }

  protected onExpandedChange(expanded: boolean): void {
    if (expanded && !this.unavailable() && !this.composing()) this.popupRequested.set(true);
    else if (this.expanded()) this.closeOptions();
  }

  protected dismissOnEscape(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.popupRequested() || event.isComposing || this.composing()) {
      return;
    }
    // There is no Aria popup to dismiss when the query has no matches.
    event.preventDefault();
    this.closeOptions();
  }

  protected updateDraft(text: string): void {
    if (this.unavailable() || this.composing()) return;
    this.draft.set(text);
    this.popupRequested.set(true);
  }

  protected startComposition(): void {
    if (!this.unavailable()) this.composing.set(true);
  }

  protected finishComposition(field: HTMLInputElement): void {
    if (!this.composing()) return;
    this.composing.set(false);
    if (this.focused()) this.updateDraft(field.value);
  }

  protected leaveSelect(event: FocusEvent): void {
    if (!this.host.contains(event.relatedTarget as Node)) this.closeOptions();
    this.leave(event);
  }

  protected selectActive(): void {
    const activeId = this.listbox()?.activeDescendant();
    const option = this.optionViews().find((view) => view.id() === activeId);
    if (option) this.select(option.value());
  }

  protected select(value: string): void {
    if (
      !this.expanded() ||
      !this.matches().some((option) => option.value === value && !option.disabled)
    ) {
      return;
    }
    this.commit(value);
    this.closeOptions();
    this.optionSelected.emit(value);
  }
}
