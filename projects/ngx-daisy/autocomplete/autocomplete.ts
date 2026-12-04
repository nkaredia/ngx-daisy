import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { CdkConnectedOverlay, type ConnectedPosition } from '@angular/cdk/overlay';
import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  Directive,
  forwardRef,
  inject,
  input,
  numberAttribute,
  output,
  Renderer2,
  signal,
  TemplateRef,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { injectDaisyUIClasses } from '@ngx-daisy/cdk/config';
import { DSY_FIELD_CONTROL, DsyValueControl } from '@ngx-daisy/cdk/form-field';
import { DsyOverlayTheme } from '@ngx-daisy/cdk/overlay';

export interface DsyAutocompleteOption {
  readonly value: string;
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

  protected readonly text = computed(() => this.value() ?? '');
  private readonly query = computed(() => this.text().trim().toLowerCase());
  private readonly eligible = computed(() => {
    const minimum = this.minQueryLength();
    return this.query().length >= (Number.isFinite(minimum) ? Math.max(0, Math.floor(minimum)) : 1);
  });
  protected readonly matches = computed(() => {
    const query = this.query();
    return this.options().filter((option) => option.value.toLowerCase().includes(query));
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
  protected readonly positions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
  ];

  constructor() {
    super();
    const renderer = inject(Renderer2);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const element = this.combobox().element;
      // Angular Aria handles input and keydown at the target. Leave these events to the IME.
      const preserveComposition = (event: InputEvent | KeyboardEvent) => {
        if (event.isComposing || this.composing()) event.stopImmediatePropagation();
      };
      const unlistenInput = renderer.listen(element, 'input', preserveComposition, {
        capture: true,
      });
      const unlistenKey = renderer.listen(element, 'keydown', preserveComposition, {
        capture: true,
      });
      // The CDK matches the width on attachment. Keep it matched while the field resizes.
      const resizeObserver =
        typeof ResizeObserver === 'undefined'
          ? undefined
          : new ResizeObserver(() => {
              const overlay = this.connectedOverlay()?.overlayRef;
              if (!overlay?.hasAttached()) return;
              overlay.updateSize({ width: element.getBoundingClientRect().width });
              overlay.updatePosition();
            });
      resizeObserver?.observe(element, { box: 'border-box' });
      destroyRef.onDestroy(() => {
        unlistenInput();
        unlistenKey();
        resizeObserver?.disconnect();
      });
    });
    afterRenderEffect({
      write: () => {
        if (this.unavailable()) this.closeSuggestions();

        // Aria expands before updating the query. A fast edit can leave the bound value
        // unchanged while Aria's model changed, so reconcile with actual popup visibility.
        const ariaExpanded = this.combobox().expanded;
        const expanded = this.expanded();
        if (ariaExpanded() !== expanded) ariaExpanded.set(expanded);
      },
    });
    afterRenderEffect({
      write: () => {
        const listbox = this.listbox();
        if (listbox?.activeDescendant()) {
          listbox.scrollActiveItemIntoView({ block: 'nearest', inline: 'nearest' });
        }
      },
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

  protected updateText(text: string): void {
    if (this.unavailable() || this.composing()) return;
    this.value.set(text);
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
    if (!this.host.contains(event.relatedTarget as Node)) this.closeSuggestions();
    this.leave(event);
  }

  protected select(values: string[]): void {
    if (!this.expanded() || values.length === 0) return;
    const value = values[0];
    if (!this.matches().some((option) => option.value === value && !option.disabled)) return;
    this.value.set(value);
    this.closeSuggestions();
    this.optionSelected.emit(value);
  }
}
