import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  ElementRef,
  NO_ERRORS_SCHEMA,
  TemplateRef,
  ViewEncapsulation,
  computed,
  contentChild,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { TextField } from '@nativescript/core';
import { DsyInput } from '@ngx-daisy/native/input';
import {
  DsyNativeMenuService,
  type DsyNativeMenuItemContext,
  type DsyNativeMenuRef,
} from '@ngx-daisy/native/menu';
import { DsyTheme } from '@ngx-daisy/native/theme';

export interface DsyAutocompleteOption {
  readonly value: string;
  readonly label?: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

export interface DsyAutocompleteOptionContext {
  readonly $implicit: DsyAutocompleteOption;
  readonly active: boolean;
}

@Directive({ selector: 'ng-template[dsyAutocompleteOption]', standalone: true })
export class DsyAutocompleteOptionTemplate {
  readonly template = inject<TemplateRef<DsyAutocompleteOptionContext>>(TemplateRef);

  static ngTemplateContextGuard(
    _directive: DsyAutocompleteOptionTemplate,
    context: unknown,
  ): context is DsyAutocompleteOptionContext {
    return true;
  }
}

/** Edits text directly while displaying suggestions in a focus-preserving native layer. */
@Component({
  selector: 'TextField[dsyAutocomplete]',
  standalone: true,
  imports: [NgTemplateOutlet],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './autocomplete.html',
  styleUrl: './autocomplete.scss',
  exportAs: 'dsyAutocomplete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    closeOnReturn: 'false',
    updateTextTrigger: 'textChanged',
    '(loaded)': 'loaded.set(true)',
    '(unloaded)': 'onUnload()',
    '(focus)': 'onFocus()',
    '(returnPress)': 'onReturn()',
    '[hint]': 'placeholder()',
    '[class]': 'inputClasses()',
  },
})
export class DsyAutocomplete extends DsyInput {
  readonly options = input<readonly DsyAutocompleteOption[]>([]);
  readonly placeholder = input('');
  readonly minQueryLength = input(1, { transform: numberAttribute });
  readonly maxHeight = input(248, { transform: numberAttribute });
  readonly inputClass = input('');
  readonly panelClass = input('');
  readonly optionClass = input('');
  readonly optionSelected = output<DsyAutocompleteOption>();

  private readonly editor = inject<ElementRef<TextField>>(ElementRef).nativeElement;
  private readonly menus = inject(DsyNativeMenuService);
  private readonly theme = inject(DsyTheme, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private readonly menuOption = viewChild<TemplateRef<DsyNativeMenuItemContext>>('menuOption');
  protected readonly optionTemplate = contentChild(DsyAutocompleteOptionTemplate);
  protected readonly loaded = signal(false);
  private readonly focused = signal(false);
  private readonly opened = signal(false);
  private readonly revision = signal(0);
  private readonly dismissedRevision = signal(-1);
  private ref?: DsyNativeMenuRef;
  private touchedInSession = false;
  private readonly editable = computed(
    () => !this.disabled() && !this.readonly() && !this.hidden(),
  );
  protected readonly inputClasses = computed(() =>
    [this.classes(), this.inputClass()].filter(Boolean).join(' '),
  );
  private readonly eligible = computed(() => {
    const limit = this.minQueryLength();
    return this.value().trim().length >= (Number.isFinite(limit) ? Math.max(0, limit) : 1);
  });
  private readonly matching = computed(() => {
    const term = this.value().trim().toLocaleLowerCase();
    return this.options().filter(
      ({ value, label }) =>
        value.toLocaleLowerCase().includes(term) || label?.toLocaleLowerCase().includes(term),
    );
  });
  protected readonly activeOption = computed(() =>
    this.matching().find((option) => !option.disabled),
  );
  private readonly items = computed(() =>
    this.matching().map((option) => ({
      id: option.value,
      label: option.label ?? option.value,
      description: option.description,
      disabled: option.disabled,
      checked: option.value === this.value(),
    })),
  );

  constructor() {
    super();
    this.destroyRef.onDestroy(() => this.ref?.close('owner'));
    effect(() => {
      const show =
        this.loaded() &&
        this.focused() &&
        this.editable() &&
        this.eligible() &&
        this.matching().length > 0 &&
        this.revision() !== this.dismissedRevision();
      if (!show) this.ref?.close('owner');
      else if (!this.opened()) this.openSuggestions();
    });
    effect(() => {
      const values = this.options().map((option) => option.value);
      if (new Set(values).size !== values.length)
        throw new Error('dsyAutocomplete option values must be unique.');
    });
  }

  close(): void {
    this.dismissedRevision.set(this.revision());
    this.ref?.close();
  }

  protected onUnload(): void {
    this.loaded.set(false);
    this.focused.set(false);
    this.ref?.close('owner');
  }

  protected onFocus(): void {
    if (this.focused() || !this.editable()) return;
    this.touchedInSession = false;
    this.focused.set(true);
    this.dismissedRevision.set(-1);
  }

  protected override revealEditor(): void {
    // The nonmodal suggestion layer coordinates the editor and result list together.
  }

  protected override onBlur(): void {
    if (!this.focused()) return;
    this.focused.set(false);
    this.ref?.close('owner');
    this.markTouched();
  }

  protected override onTextChange(raw: unknown): void {
    const previous = this.value();
    super.onTextChange(raw);
    if (this.value() !== previous) this.revision.update((revision) => revision + 1);
  }

  protected onReturn(): void {
    const option = this.opened() ? this.activeOption() : undefined;
    if (option && this.editable()) this.choose(option.value);
    else this.editor.dismissSoftInput();
  }

  protected optionFor(id: string): DsyAutocompleteOption | undefined {
    return this.matching().find((option) => option.value === id);
  }

  private choose(id: string): void {
    const option = this.optionFor(id);
    if (
      !option ||
      option.disabled ||
      !this.editable() ||
      !this.focused() ||
      this.revision() === this.dismissedRevision()
    )
      return;
    this.dismissedRevision.set(this.revision());
    this.value.set(option.value);
    this.optionSelected.emit(option);
    this.markTouched();
    this.ref?.close('selection');
    this.editor.dismissSoftInput();
  }

  private markTouched(): void {
    if (this.touchedInSession || !this.editable()) return;
    this.touchedInSession = true;
    this.touch.emit();
  }

  private openSuggestions(): void {
    if (!this.editor.isLoaded) return;
    const menu = this.menus.open(this.editor, this.items, {
      interaction: 'nonmodal',
      width: 'anchor',
      maxHeight: this.maxHeight(),
      panelClass: this.panelClass(),
      itemClass: this.optionClass(),
      itemTemplate: this.optionTemplate() ? this.menuOption() : undefined,
      theme: this.theme?.theme,
      selected: (id) => this.choose(id),
    });
    this.ref = menu;
    this.opened.set(true);
    menu.closed.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((reason) => {
      if (reason !== 'owner' && reason !== 'selection') this.dismissedRevision.set(this.revision());
      this.ref = undefined;
      this.opened.set(false);
    });
  }
}
