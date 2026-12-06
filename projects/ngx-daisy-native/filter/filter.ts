import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  inject,
  input,
  model,
  output,
  viewChildren,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import type { Button } from '@nativescript/core';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { DSY_NATIVE_FIELD } from '@ngx-daisy/native/form-field';
import { X } from 'lucide';

export interface DsyFilterOption {
  value: string;
  label: string;
  disabled?: boolean;
}

/** A nullable single selection that stays visible beside a dedicated clear action. */
@Component({
  selector: 'FlexboxLayout[dsyFilter]',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './filter.html',
  styleUrl: './filter.scss',
  exportAs: 'dsyFilter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-filter',
    flexWrap: 'wrap',
    '[visibility]': 'hidden() ? "collapsed" : "visible"',
    '[accessibilityHidden]': 'hidden()',
  },
})
export class DsyFilter implements FormValueControl<string | null> {
  readonly value = model<string | null>(null);
  readonly options = input<readonly DsyFilterOption[]>([]);
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly size = input<DsyButtonSize>('md');
  readonly label = input('');
  readonly description = input('');
  readonly resetLabel = input('Clear filter');
  readonly optionClass = input('');
  readonly resetClass = input('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly touch = output<void>();

  private readonly context = inject(DSY_NATIVE_FIELD, { optional: true });
  private readonly buttons = viewChildren<unknown, ElementRef<Button>>('chip', {
    read: ElementRef,
  });
  private readonly selectedOption = computed(() =>
    this.options().find((option) => option.value === this.value()),
  );
  protected readonly visibleOptions = computed(() => {
    const selection = this.selectedOption();
    return selection ? [selection] : this.options();
  });
  protected readonly editable = computed(
    () => !this.disabled() && !this.readonly() && !this.hidden(),
  );
  protected readonly accessibleLabel = computed(
    () => this.label() || this.context?.label() || 'Filter',
  );
  protected readonly accessibleDescription = computed(
    () => this.description() || this.context?.description() || '',
  );
  protected readonly optionColor = computed(() =>
    this.invalid() && this.touched() ? 'error' : this.color(),
  );
  protected readonly resetIcon = X;

  clear(): void {
    if (this.editable() && this.value() !== null) this.updateValue(null);
  }

  focus(): void {
    if (!this.editable()) return;
    this.buttons()
      .find((chip) => chip.nativeElement.isEnabled)
      ?.nativeElement.focus();
  }

  protected select(option: DsyFilterOption): void {
    if (
      this.editable() &&
      !option.disabled &&
      this.value() !== option.value &&
      this.visibleOptions().includes(option)
    ) {
      this.updateValue(option.value);
    }
  }

  private updateValue(value: string | null): void {
    this.value.set(value);
    this.touch.emit();
  }
}
