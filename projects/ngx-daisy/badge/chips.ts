import {
  afterNextRender,
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  input,
  linkedSignal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { LucideCheck, LucidePencil, LucideX } from '@lucide/angular';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DSY_FIELD_CONTROL, DsyValueControl } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyBadge } from './badge';

export interface DsyChipOption {
  readonly value: string;
  readonly label: string;
  readonly disabled?: boolean;
}

interface ChipEdit {
  readonly index: number;
  readonly value: string;
}

@Component({
  selector: 'dsy-chips',
  standalone: true,
  imports: [DsyBadge, DsyButton, DsyInput, LucideCheck, LucidePencil, LucideX],
  templateUrl: './chips.html',
  styleUrl: './chips.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [{ provide: DSY_FIELD_CONTROL, useExisting: DsyChips }],
  host: {
    class: 'dsy-chips',
    '[attr.id]': 'null',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'leave($event)',
  },
})
export class DsyChips
  extends DsyValueControl<readonly string[]>
  implements FormValueControl<readonly string[] | null>
{
  readonly mode = input<'entry' | 'selection'>('entry');
  /** Allows several selected options in selection mode. */
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly options = input<readonly DsyChipOption[]>([]);
  readonly color = input<ReturnType<DsyBadge['color']>>('primary');
  readonly size = input<ReturnType<DsyBadge['size']>>('lg');
  readonly placeholder = input('Add a chip');
  readonly chipClass = input('');
  readonly inputClass = input('');

  protected readonly draft = linkedSignal({ source: this.mode, computation: () => '' });
  protected readonly editing = linkedSignal({
    source: this.mode,
    computation: (): ChipEdit | null => null,
  });
  protected readonly values = computed(() => this.value() ?? []);
  protected readonly unavailable = computed(
    () => this.hidden() || this.isDisabled() || this.readonly(),
  );
  protected readonly duplicate = computed(() => {
    const draft = this.draft().trim();
    return draft !== this.editing()?.value && this.values().includes(draft);
  });
  protected readonly groupName = computed(() => this.name() || this.id());
  protected readonly choices = computed(() => {
    // Recreate the native controls when their type changes. A checked checkbox
    // changing into a radio can clear a checked sibling before Angular updates it.
    const type = this.multiple() ? 'checkbox' : 'radio';
    return this.options().map((option) => ({ option, type, key: `${type}:${option.value}` }));
  });
  private readonly draftInput = viewChild<ElementRef<HTMLInputElement>>('draftInput');
  private readonly injector = inject(Injector);

  override focus(options?: FocusOptions): void {
    const input = this.draftInput()?.nativeElement;
    if (input) input.focus(options);
    else super.focus(options);
  }

  override reset(): void {
    super.reset();
    this.clearDraft();
  }

  protected isSelected(value: string): boolean {
    return this.multiple() ? this.values().includes(value) : this.values()[0] === value;
  }

  protected selectOption(option: DsyChipOption, checked: boolean): void {
    if (this.unavailable() || option.disabled || checked === this.isSelected(option.value)) return;
    if (this.multiple()) {
      const values = this.values();
      this.commit(
        checked ? [...values, option.value] : values.filter((value) => value !== option.value),
      );
    } else if (checked) {
      this.commit([option.value]);
    }
  }

  protected handleDraftKey(event: KeyboardEvent): void {
    if (event.isComposing || this.unavailable()) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      this.saveDraft();
    } else if (event.key === 'Escape' && this.editing() !== null) {
      event.preventDefault();
      event.stopPropagation();
      this.cancelEdit();
    }
  }

  protected updateDraft(value: string): void {
    if (!this.unavailable()) this.draft.set(value);
  }

  protected edit(index: number): void {
    const value = this.values()[index];
    if (this.unavailable() || value === undefined) return;
    const edit = { index, value };
    this.editing.set(edit);
    this.draft.set(value);
    afterNextRender(
      () => {
        const input = this.draftInput()?.nativeElement;
        if (input && !this.unavailable() && this.editing() === edit) {
          input.focus();
          input.select();
        }
      },
      { injector: this.injector },
    );
  }

  protected saveDraft(): void {
    const draft = this.draft().trim();
    if (this.unavailable() || !draft || this.duplicate()) return;
    const edited = this.editing();
    const values = this.values();
    if (edited === null) this.commit([...values, draft]);
    else if (edited.value !== draft && values[edited.index] === edited.value) {
      this.commit(values.map((value, index) => (index === edited.index ? draft : value)));
    }
    this.cancelEdit();
  }

  protected remove(index: number): void {
    if (this.unavailable()) return;
    const edited = this.editing();
    this.commit(this.values().filter((_, itemIndex) => itemIndex !== index));
    if (edited?.index === index) this.clearDraft();
    else if (edited && edited.index > index)
      this.editing.set({ ...edited, index: edited.index - 1 });
    this.focus();
  }

  protected cancelEdit(): void {
    this.clearDraft();
    this.focus();
  }

  private clearDraft(): void {
    this.editing.set(null);
    this.draft.set('');
  }
}
