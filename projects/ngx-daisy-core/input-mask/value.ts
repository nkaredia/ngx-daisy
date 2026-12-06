import {
  formatDsyInputMask,
  getDsyInputMaskEditableValue,
  type DsyInputMaskFormatter,
  type DsyInputMaskValueCodec,
} from './formatter';

export type DsyInputMaskValueMode = 'formatted' | 'raw' | 'typed';

function typedCodec<T>(mask: DsyInputMaskFormatter<T>): DsyInputMaskValueCodec<T> {
  if (!mask.typedValue) {
    throw new TypeError('dsyInputMaskValue="typed" requires a formatter with a typedValue codec.');
  }
  return mask.typedValue;
}

export function readMaskValue<T>(
  display: string,
  mask: DsyInputMaskFormatter<T>,
  mode: DsyInputMaskValueMode,
): string | T {
  if (mode === 'raw')
    return mask.rawValue?.parse(display) ?? getDsyInputMaskEditableValue(display, mask);
  if (mode === 'typed') return typedCodec(mask).parse(display);
  return display;
}

export function writeMaskValue<T>(
  value: string | T | null | undefined,
  mask: DsyInputMaskFormatter<T>,
  mode: DsyInputMaskValueMode,
): string {
  if (mode === 'typed') {
    const codec = typedCodec(mask);
    return formatDsyInputMask(value == null ? '' : codec.format(value as T), mask);
  }
  const text = value == null ? '' : String(value);
  const draft =
    mode === 'raw' && mask.rawValue && value != null ? mask.rawValue.format(text) : text;
  return formatDsyInputMask(draft, mask);
}
