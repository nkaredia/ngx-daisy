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
  numberAttribute,
  output,
  signal,
  viewChild,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import type { PropertyChangeData, TextField } from '@nativescript/core';
import type { DsyButtonColor, DsyButtonSize } from '@ngx-daisy/core/button';
import { DSY_NATIVE_FIELD } from '@ngx-daisy/native/form-field';

/** A single native editor presented as a series of themed code slots. */
@Component({
  selector: 'GridLayout[dsyOtp]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  templateUrl: './otp.html',
  styleUrl: './otp.scss',
  exportAs: 'dsyOtp',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'dsy-native-otp',
    '[class.dsy-native-otp-disabled]': 'disabled()',
    '[visibility]': 'hidden() ? "collapsed" : "visible"',
    '[accessibilityHidden]': 'hidden()',
  },
})
export class DsyOtp implements FormValueControl<string> {
  readonly value = model('');
  readonly length = input(6, { transform: numberAttribute });
  readonly numeric = input(true, { transform: booleanAttribute });
  readonly joined = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  readonly hidden = input(false, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly touched = input(false, { transform: booleanAttribute });
  readonly label = input('');
  readonly description = input('');
  readonly color = input<DsyButtonColor>(undefined, { alias: 'dsyColor' });
  readonly size = input<DsyButtonSize>('md');
  readonly visualClass = input('');
  readonly inputClass = input('');
  readonly boxClass = input('');
  readonly touch = output<void>();
  /** Emits when a user edit produces a different complete code. */
  readonly completed = output<string>();

  private readonly context = inject(DSY_NATIVE_FIELD, { optional: true });
  private readonly editor = viewChild<ElementRef<TextField>>('editor');
  private blurTimer: ReturnType<typeof setTimeout> | undefined;
  protected readonly focused = signal(false);
  protected readonly editable = computed(
    () => !this.disabled() && !this.readonly() && !this.hidden(),
  );
  protected readonly accessibleLabel = computed(
    () => this.label() || this.context?.label() || 'Verification code',
  );
  protected readonly accessibleDescription = computed(
    () => this.description() || this.context?.description() || '',
  );
  private readonly count = computed(() => {
    const length = this.length();
    return Number.isFinite(length) ? Math.max(1, Math.min(8, Math.floor(length))) : 6;
  });
  protected readonly code = computed(() => this.normalize(this.value()));
  protected readonly cells = computed(() => {
    const characters = Array.from(this.code());
    return Array.from({ length: this.count() }, (_, index) => characters[index] ?? '');
  });
  protected readonly columns = computed(() =>
    Array.from({ length: this.count() }, () => '*').join(','),
  );
  protected readonly classes = computed(() =>
    [
      'dsy-native-otp-slots',
      `dsy-native-otp-${this.size()}`,
      this.color() ? `dsy-native-otp-${this.color()}` : '',
      this.joined() ? 'dsy-native-otp-joined' : '',
      this.focused() && this.editable() ? 'dsy-native-otp-focused' : '',
      this.invalid() && this.touched() ? 'dsy-native-otp-invalid' : '',
      this.visualClass(),
    ]
      .filter(Boolean)
      .join(' '),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.blurTimer));
    effect(() => {
      if (!this.editable() && this.focused()) this.blur();
    });
  }

  focus(): void {
    clearTimeout(this.blurTimer);
    if (this.editable()) this.editor()?.nativeElement.focus();
  }

  blur(): void {
    const editor = this.editor()?.nativeElement;
    clearTimeout(this.blurTimer);
    // UIKit applies the proposed text after returning from the text change callback.
    this.blurTimer = setTimeout(() => {
      if (editor?.isLoaded) editor.dismissSoftInput();
    }, 0);
  }

  protected onBlur(): void {
    this.focused.set(false);
    if (this.editable()) this.touch.emit();
  }

  protected onTextChange(raw: unknown): void {
    const event = raw as PropertyChangeData;
    const previous = this.code();
    if (typeof event.value !== 'string' || event.value === previous) return;

    const next = this.editable() ? this.normalize(event.value) : previous;
    if (next !== previous) this.value.set(next);
    // Correct the field even when normalization leaves the Angular value unchanged.
    if (next !== event.value) (event.object as TextField).text = next;
    if (next !== previous && Array.from(next).length === this.count()) this.completed.emit(next);
  }

  private normalize(text: string): string {
    const code = this.numeric() ? text.replace(/[^0-9]/g, '') : text;
    return Array.from(code).slice(0, this.count()).join('');
  }
}
