import {
  Directive,
  ElementRef,
  Injector,
  Renderer2,
  computed,
  effect,
  forwardRef,
  inject,
  input,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { ɵDSY_INPUT_MASK_CONTROL } from '@ngx-daisy/cdk/input-mask';
import {
  readMaskValue,
  writeMaskValue,
  type DsyInputMaskFormatter,
  type DsyInputMaskValueMode,
} from '@ngx-daisy/core/input-mask';

export type { DsyInputMaskValueMode } from '@ngx-daisy/core/input-mask';

interface ValueConfiguration {
  readonly mask: DsyInputMaskFormatter | null;
  readonly mode: DsyInputMaskValueMode;
}

@Directive({
  selector: 'input[dsyInputMask][dsyInputMaskValue], textarea[dsyInputMask][dsyInputMaskValue]',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DsyInputMaskValue), multi: true },
  ],
  host: { '(blur)': 'touch()' },
})
export class DsyInputMaskValue implements ControlValueAccessor {
  readonly mode = input<DsyInputMaskValueMode, DsyInputMaskValueMode | ''>('formatted', {
    alias: 'dsyInputMaskValue',
    transform: (mode) => mode || 'formatted',
  });

  private readonly element =
    inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef).nativeElement;
  private readonly renderer = inject(Renderer2);
  private readonly injector = inject(Injector);
  // Resolve the mask after Angular creates the accessors, since the mask also reads form directives.
  private readonly control = computed(() =>
    this.injector.get(ɵDSY_INPUT_MASK_CONTROL, undefined, { self: true }),
  );
  private readonly configuration = computed<ValueConfiguration>(() => ({
    mode: this.mode(),
    mask: this.control().resolvedMask(),
  }));
  private latest?: {
    readonly value: unknown;
    readonly display: string;
    readonly configuration: ValueConfiguration;
  };
  private onTouched = () => {};

  constructor() {
    effect(() => {
      const configuration = this.configuration();
      if (this.latest && this.latest.configuration !== configuration) {
        this.render(this.latest.value, configuration);
      }
    });
  }

  writeValue(value: unknown): void {
    this.render(value, this.configuration());
  }

  registerOnChange(change: (value: unknown) => void): void {
    this.control().registerValueAccessor((display) => {
      const configuration = this.configuration();
      const { mask, mode } = configuration;
      if (this.latest?.configuration === configuration && this.latest.display === display) return;
      if (mode === 'typed' && !mask) return;
      const value = mask ? readMaskValue(display, mask, mode) : display;
      this.latest = { value, display, configuration };
      change(value);
    });
  }

  registerOnTouched(touch: () => void): void {
    this.onTouched = touch;
  }

  setDisabledState(disabled: boolean): void {
    this.renderer.setProperty(this.element, 'disabled', disabled);
  }

  protected touch(): void {
    this.onTouched();
  }

  private render(value: unknown, configuration: ValueConfiguration): void {
    const { mask, mode } = configuration;
    const display = mask
      ? writeMaskValue(value, mask, mode)
      : mode === 'typed' || value == null
        ? ''
        : String(value);
    if (display !== this.element.value) this.renderer.setProperty(this.element, 'value', display);
    this.latest = { value, display, configuration };
  }
}
