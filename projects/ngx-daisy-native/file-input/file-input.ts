import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import type { Button } from '@nativescript/core';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';
import { DsyButton } from '@ngx-daisy/native/button';
import { DsyButtonIcon } from '@ngx-daisy/native/control-icon';
import { DSY_NATIVE_FIELD } from '@ngx-daisy/native/form-field';
import { X } from 'lucide';
import { DSY_FILE_PICKER } from './file-picker';
import type { DsyNativeFile, FilePickerRef } from './file-picker.types';

/** Opens the native document picker and exposes the selected document metadata. */
@Component({
  selector: 'StackLayout[dsyFileInput]',
  standalone: true,
  imports: [DsyButton, DsyButtonIcon],
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './file-input.html',
  styleUrl: './file-input.scss',
  exportAs: 'dsyFileInput',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-file-input',
    '[visibility]': 'hidden() ? "collapse" : "visible"',
    '[accessibilityHidden]': 'hidden()',
    '(unloaded)': 'abortSelection()',
  },
})
export class DsyFileInput implements FormValueControl<readonly DsyNativeFile[] | null> {
  readonly value = model<readonly DsyNativeFile[] | null>(null);
  readonly accept = input('');
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly size = input<DsyButtonSize>('md');
  readonly variant = input<'bordered' | 'ghost'>('bordered');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly label = input('');
  readonly description = input('');
  readonly browseLabel = input('Browse files');
  readonly clearLabel = input('Clear files');
  readonly emptyText = input('No files selected');
  readonly inputClass = input('');
  readonly buttonClass = input('');
  readonly statusClass = input('');
  readonly selectionChange = output<readonly DsyNativeFile[]>();
  readonly selectionError = output<unknown>();
  readonly touch = output<void>();

  private readonly picker = inject(DSY_FILE_PICKER);
  private readonly context = inject(DSY_NATIVE_FIELD, { optional: true });
  private readonly trigger = viewChild<unknown, ElementRef<Button>>('trigger', {
    read: ElementRef,
  });
  private request?: FilePickerRef;
  protected readonly choosing = signal(false);
  protected readonly clearIcon = X;
  protected readonly editable = computed(
    () => !this.disabled() && !this.readonly() && !this.hidden(),
  );
  protected readonly accessibleLabel = computed(() => {
    const label = this.label() || this.context?.label();
    return label ? `${label}, ${this.browseLabel()}` : this.browseLabel();
  });
  protected readonly accessibleDescription = computed(
    () => this.description() || this.context?.description() || '',
  );
  protected readonly status = computed(
    () =>
      this.value()
        ?.map((file) => file.name)
        .join(', ') || this.emptyText(),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.abortSelection());
    effect(() => {
      if (!this.editable()) this.abortSelection();
    });
  }

  focus(): void {
    if (this.editable()) this.trigger()?.nativeElement.focus();
  }

  async open(): Promise<void> {
    const anchor = this.trigger()?.nativeElement;
    if (!anchor?.isLoaded || !this.editable() || this.choosing()) return;

    const startingValue = this.value();
    const multiple = this.multiple();
    this.choosing.set(true);
    let request: FilePickerRef | undefined;
    try {
      request = this.picker(anchor, { accept: this.accept(), multiple });
      this.request = request;
      const files = await request.result;
      if (
        this.request !== request ||
        !this.editable() ||
        this.value() !== startingValue ||
        !files?.length
      )
        return;
      const unique = Array.from(new Map(files.map((file) => [file.uri, file])).values());
      this.commit(multiple && this.multiple() ? unique : unique.slice(0, 1));
    } catch (error) {
      if (this.request === request && this.editable()) this.selectionError.emit(error);
    } finally {
      if (this.request === request) {
        this.request = undefined;
        this.choosing.set(false);
      }
    }
  }

  clear(): void {
    if (!this.editable()) return;
    this.abortSelection();
    if (this.value()?.length) this.commit([]);
  }

  protected abortSelection(): void {
    const request = this.request;
    this.request = undefined;
    this.choosing.set(false);
    request?.cancel();
  }

  private commit(files: readonly DsyNativeFile[]): void {
    this.value.set(files);
    this.selectionChange.emit(files);
    this.touch.emit();
  }
}
