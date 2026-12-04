export interface DsyInputMaskPosition {
  /** UTF-16 offset in the value before formatting. */
  readonly source: number;
  /** UTF-16 offset in the formatted text. */
  readonly display: number;
  readonly sourceLength?: number;
  readonly displayLength?: number;
}

export interface DsyInputMaskResult {
  readonly text: string;
  readonly positions: readonly DsyInputMaskPosition[];
  /** Editable end of the value, before any fixed suffix. */
  readonly caretEnd?: number;
}

export interface DsyInputMaskEdit {
  readonly inputType: string;
  readonly previousValue: string;
  readonly selectionStart: number | null;
  readonly selectionEnd: number | null;
}

export interface DsyInputMaskValueCodec<T> {
  /** Read a formatted draft as a model value. */
  parse(display: string): T;
  /** Convert a model value into text accepted by the formatter. */
  format(value: T): string;
}

export interface DsyInputMaskFormatter<T = unknown> {
  format(value: string, edit?: DsyInputMaskEdit): DsyInputMaskResult;
  /** Check the proposed native value, including incomplete drafts, before formatting it. */
  acceptsEdit?(value: string, edit?: DsyInputMaskEdit): boolean;
  readonly rawValue?: DsyInputMaskValueCodec<string>;
  readonly typedValue?: DsyInputMaskValueCodec<T>;
}

/** Format a value before setting it programmatically on the input or its form model. */
export function formatDsyInputMask(value: string, mask: DsyInputMaskFormatter): string {
  return mask.format(value).text;
}

/** Return the formatted value's editable characters, including meaningful editable punctuation. */
export function getDsyInputMaskEditableValue(value: string, mask: DsyInputMaskFormatter): string {
  const { text, positions } = mask.format(value);
  return [...positions]
    .sort((a, b) => a.display - b.display)
    .map(({ display, displayLength = 1 }) => text.slice(display, display + displayLength))
    .join('');
}
