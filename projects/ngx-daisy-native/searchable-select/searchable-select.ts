import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NO_ERRORS_SCHEMA,
  TemplateRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  contentChild,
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
import type { FormValueControl } from '@angular/forms/signals';
import type { TextField } from '@nativescript/core';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';
import { DSY_NATIVE_FIELD } from '@ngx-daisy/native/form-field';
import { DsyInput } from '@ngx-daisy/native/input';
import {
  DsyNativeMenuService,
  type DsyNativeMenuItemContext,
  type DsyNativeMenuRef,
} from '@ngx-daisy/native/menu';
import {
  DsyNativeSelectTrigger,
  DsySelectOptionTemplate,
  type DsySelectOption,
} from '@ngx-daisy/native/select';
import { DsyTheme } from '@ngx-daisy/native/theme';

export type DsySearchableSelectOption = DsySelectOption;

/** Selects one option value via a filter editor inside an anchored native popover. */
@Component({
  selector: 'GridLayout[dsySearchableSelect]',
  standalone: true,
  imports: [DsyNativeSelectTrigger, DsyInput, NgTemplateOutlet],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './searchable-select.html',
  styleUrl: './searchable-select.scss',
  exportAs: 'dsySearchableSelect',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-select',
    '[class.dsy-native-select-invalid]': 'invalid() && touched()',
    '[class.dsy-native-select-disabled]': 'isDisabled()',
    '[visibility]': 'hidden() ? "collapsed" : "visible"',
    '[accessibilityHidden]': 'hidden()',
  },
})
export class DsySearchableSelect implements FormValueControl<string | null> {
  readonly value = model<string | null>(null);
  readonly options = input<readonly DsySearchableSelectOption[]>([]);
  readonly placeholder = input('Choose an option');
  readonly searchPlaceholder = input('Search options');
  readonly searchLabel = input('Search options');
  readonly emptyText = input('No matching options.');
  readonly label = input('');
  readonly description = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly size = input<DsyButtonSize>('md');
  readonly triggerClass = input('');
  readonly indicatorClass = input('');
  readonly inputClass = input('');
  readonly panelClass = input('');
  readonly optionClass = input('');
  readonly maxHeight = input(360, { transform: numberAttribute });
  readonly optionSelected = output<string>();
  readonly touch = output<void>();

  private readonly field = inject(DSY_NATIVE_FIELD, { optional: true });
  private readonly theme = inject(DsyTheme, { optional: true });
  private readonly menus = inject(DsyNativeMenuService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly trigger = viewChild(DsyNativeSelectTrigger);
  private readonly header = viewChild<TemplateRef<unknown>>('searchHeader');
  private readonly editor = viewChild<unknown, ElementRef<TextField>>('searchEditor', {
    read: ElementRef,
  });
  private readonly menuOption = viewChild<TemplateRef<DsyNativeMenuItemContext>>('menuOption');
  protected readonly optionTemplate = contentChild(DsySelectOptionTemplate);
  protected readonly query = signal('');
  private readonly panelOpen = signal(false);
  readonly opened = this.panelOpen.asReadonly();
  private ref?: DsyNativeMenuRef;
  private closing = false;

  private readonly optionsByValue = computed(
    () => new Map(this.options().map((option) => [option.value, option])),
  );
  protected readonly accessibleLabel = computed(
    () => this.label() || this.field?.label() || 'Choose an option',
  );
  protected readonly accessibleDescription = computed(
    () => this.description() || this.field?.description() || '',
  );
  protected readonly selectedLabel = computed(() => {
    const value = this.value();
    return (
      (value === null ? undefined : this.optionsByValue().get(value)?.label) ?? this.placeholder()
    );
  });
  protected readonly isDisabled = computed(
    () =>
      this.disabled() ||
      this.readonly() ||
      this.hidden() ||
      !this.options().some((option) => !option.disabled),
  );
  private readonly matches = computed(() => {
    const term = this.query().trim().toLowerCase();
    return term
      ? this.options().filter((option) => option.label.toLowerCase().includes(term))
      : this.options();
  });
  private readonly menuItems = computed(() =>
    this.matches().map((option) => ({
      id: option.value,
      label: option.label,
      description: option.description,
      disabled: option.disabled,
      checked: option.value === this.value(),
    })),
  );

  constructor() {
    this.destroyRef.onDestroy(() => this.ref?.close('owner'));
    effect(() => {
      if (this.isDisabled() && this.ref) {
        this.closing = true;
        this.ref.close('owner');
      }
    });
    effect(() => {
      if (this.optionsByValue().size !== this.options().length)
        throw new Error('dsySearchableSelect option values must be unique.');
    });
  }

  open(): void {
    const anchor = this.trigger()?.anchor();
    const header = this.header();
    if (this.isDisabled() || this.opened() || !anchor?.isLoaded || !header) return;
    this.query.set('');
    this.closing = false;
    this.panelOpen.set(true);
    try {
      this.ref = this.menus.open(anchor, this.menuItems, {
        presentation: 'native',
        label: this.accessibleLabel(),
        width: 'anchor',
        maxHeight: this.maxHeight(),
        panelClass: this.panelClass(),
        theme: this.theme?.theme,
        pinnedHeader: header,
        emptyText: this.emptyText(),
        itemClass: this.optionClass(),
        itemTemplate: this.optionTemplate() ? this.menuOption() : undefined,
        initialFocus: () => this.editor()?.nativeElement,
        selected: (value) => this.select(value),
      });
      this.ref.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((reason) => {
        this.ref = undefined;
        this.query.set('');
        this.panelOpen.set(false);
        if (reason === 'dismiss' || reason === 'selection') this.touch.emit();
      });
    } catch (error) {
      this.panelOpen.set(false);
      throw error;
    }
  }

  close(): void {
    this.closing = true;
    this.ref?.close();
  }

  focus(): void {
    if (!this.isDisabled()) this.trigger()?.anchor()?.focus();
  }

  protected optionFor(id: string): DsySearchableSelectOption | undefined {
    return this.optionsByValue().get(id);
  }

  protected updateQuery(query: string): void {
    if (this.opened() && !this.closing && !this.isDisabled()) this.query.set(query);
  }

  protected selectOnlyMatch(): void {
    const enabled = this.matches().filter((option) => !option.disabled);
    if (enabled.length === 1) this.select(enabled[0].value);
  }

  private select(value: string): void {
    const ref = this.ref;
    if (
      !ref ||
      this.closing ||
      this.isDisabled() ||
      !this.matches().some((option) => option.value === value && !option.disabled)
    )
      return;
    this.closing = true;
    this.value.set(value);
    ref.close('selection');
    if (!this.destroyRef.destroyed) this.optionSelected.emit(value);
  }
}
