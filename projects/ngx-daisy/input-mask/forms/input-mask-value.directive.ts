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
import {
  ɵDSY_INPUT_MASK_CONTROL,
  formatDsyInputMask,
  getDsyInputMaskEditableValue,
  type DsyInputMaskFormatter,
} from '@ngx-daisy/cdk/input-mask';

export type DsyInputMaskValueMode = 'formatted' | 'raw' | 'typed';

interface ValueConfiguration {
  readonly mask: DsyInputMaskFormatter | null;
  readonly mode: DsyInputMaskValueMode;
}

function typedCodec(mask: DsyInputMaskFormatter) {
  if (!mask.typedValue) {
    throw new TypeError('dsyInputMaskValue="typed" requires a formatter with a typedValue codec.');
  }
  return mask.typedValue;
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
      let value: unknown = display;
      if (mask && mode === 'raw') {
        value = mask.rawValue?.parse(display) ?? getDsyInputMaskEditableValue(display, mask);
      } else if (mode === 'typed') {
        if (!mask) return;
        value = typedCodec(mask).parse(display);
      }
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
    let draft = '';
    if (mode === 'typed') {
      if (mask) {
        const codec = typedCodec(mask);
        if (value != null) draft = codec.format(value);
      }
    } else if (value != null) {
      const text = String(value);
      draft = mask?.rawValue && mode === 'raw' ? mask.rawValue.format(text) : text;
    }
    const display = mask ? formatDsyInputMask(draft, mask) : draft;
    if (display !== this.element.value) this.renderer.setProperty(this.element, 'value', display);
    this.latest = { value, display, configuration };
  }
}
