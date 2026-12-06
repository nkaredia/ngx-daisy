import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  NO_ERRORS_SCHEMA,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  input,
  model,
  untracked,
} from '@angular/core';
import { transformedValue, type FormValueControl } from '@angular/forms/signals';
import {
  readMaskValue,
  writeMaskValue,
  type DsyInputMaskFormatter,
  type DsyInputMaskValueMode,
} from '@ngx-daisy/core/input-mask';
import { ɵDsyTextControlState } from '@ngx-daisy/native/input';
import { DSY_NATIVE_MASK_BINDER, type NativeMaskBinding } from './mask-binding';

/** A native TextField whose displayed draft can differ from its Angular Forms value. */
@Component({
  selector: 'TextField[dsyMaskedInput]',
  standalone: true,
  schemas: [NO_ERRORS_SCHEMA],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrl: './masked-input.scss',
  template: '',
  host: {
    '[isEnabled]': '!disabled() && !hidden()',
    '[editable]': '!readonly()',
    '[visibility]': 'hidden() ? "collapse" : "visible"',
    '[accessibilityHidden]': 'hidden()',
    '[accessibilityLabel]': 'accessibleLabel()',
    '[accessibilityHint]': 'accessibleDescription()',
    '[class]': 'classes()',
    '(loaded)': 'connect()',
    '(unloaded)': 'disconnect()',
    '(focus)': 'onFocus()',
    '(blur)': 'onBlur()',
  },
})
export class DsyMaskedInput<T = unknown>
  extends ɵDsyTextControlState
  implements FormValueControl<string | T | null>
{
  readonly value = model<string | T | null>('');
  readonly mask = input.required<DsyInputMaskFormatter<T>>();
  readonly mode = input<DsyInputMaskValueMode>('formatted');

  private readonly field = this.element.nativeElement;
  private readonly bind = inject(DSY_NATIVE_MASK_BINDER);
  private readonly editable = computed(
    () => !this.disabled() && !this.readonly() && !this.hidden(),
  );
  private readonly draft = transformedValue<string | T | null, string>(this.value, {
    parse: (display) => ({ value: readMaskValue(display, this.mask(), this.mode()) }),
    format: (value) => writeMaskValue(value, this.mask(), this.mode()),
  });
  private binding?: NativeMaskBinding;
  protected focused = false;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.disconnect());
    effect(() => {
      const display = this.draft();
      const editable = this.editable();
      untracked(() => {
        if (editable && !this.binding && this.field.isLoaded) this.connect();
        if (!editable) this.releaseKeyboardReveal();
        this.write(display);
      });
    });
  }

  protected connect(): void {
    if (this.binding) return;
    this.binding = this.bind(this.field, this.mask, this.editable, (display) =>
      this.draft.set(display),
    );
    this.write(this.draft());
  }

  protected disconnect(): void {
    this.binding?.dispose();
    this.binding = undefined;
    this.focused = false;
    this.releaseKeyboardReveal();
  }

  protected onFocus(): void {
    this.focused = true;
    this.revealEditor();
  }

  protected override onBlur(): void {
    if (!this.focused) return;
    this.focused = false;
    this.binding?.endEditing();
    if (this.editable()) super.onBlur();
    else this.releaseKeyboardReveal();
  }

  private write(display: string): void {
    if (this.binding) this.binding.write(display);
    else if (this.field.text !== display) this.field.text = display;
  }
}
