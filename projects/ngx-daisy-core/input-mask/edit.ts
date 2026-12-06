import type { DsyInputMaskEdit, DsyInputMaskFormatter, DsyInputMaskPosition } from './formatter';

export interface DsyInputMaskState {
  readonly value: string;
  readonly selectionStart: number | null;
  readonly selectionEnd: number | null;
}

export interface DsyInputMaskAppliedEdit extends DsyInputMaskState {
  readonly accepted: boolean;
}

/** Apply a proposed edit and remap its UTF-16 selection without reading or writing the DOM. */
export function applyDsyInputMaskEdit(
  proposed: DsyInputMaskState,
  mask: DsyInputMaskFormatter,
  edit?: DsyInputMaskEdit,
): DsyInputMaskAppliedEdit {
  const { value, selectionStart, selectionEnd } = proposed;
  if (edit && mask.acceptsEdit && !mask.acceptsEdit(value, edit)) {
    // Deletion can repair a malformed value previously written by a form.
    if (edit.inputType.startsWith('delete') && !mask.acceptsEdit(edit.previousValue)) {
      return { ...proposed, accepted: true };
    }
    return {
      value: edit.previousValue,
      selectionStart: edit.selectionStart,
      selectionEnd: edit.selectionEnd,
      accepted: false,
    };
  }

  const { text, positions, caretEnd = text.length } = mask.format(value, edit);
  if (text === value) return { ...proposed, accepted: true };

  const editable = [...positions].sort((a, b) => a.source - b.source);
  const toDisplay = (offset: number | null) => {
    if (offset === null) return null;
    if (offset >= value.length) return caretEnd;
    const following = editable.findIndex((position) => position.source >= offset);
    const index = following < 0 ? editable.length : following;
    const previous = editable[index - 1];
    const next = editable[index];
    const previousEnd = previous ? previous.display + (previous.displayLength ?? 1) : 0;
    const previousSourceEnd = previous ? previous.source + (previous.sourceLength ?? 1) : 0;
    return Math.min(
      previousEnd + Math.max(0, offset - previousSourceEnd),
      next?.display ?? caretEnd,
    );
  };

  return {
    value: text,
    selectionStart: toDisplay(selectionStart),
    selectionEnd: toDisplay(selectionEnd),
    accepted: true,
  };
}

export function findDsyInputMaskLiteralDeletion(
  state: DsyInputMaskState,
  mask: DsyInputMaskFormatter,
  backward: boolean,
): DsyInputMaskPosition | undefined {
  const { selectionStart, selectionEnd, value } = state;
  if (selectionStart === null || selectionStart !== selectionEnd) return;
  const adjacent = selectionStart - (backward ? 1 : 0);
  if (adjacent < 0 || adjacent >= value.length) return;
  const { text, positions } = mask.format(value);
  if (value !== text) return;
  const editable = [...positions].sort((a, b) => a.display - b.display);
  const following = editable.findIndex(
    (position) => position.display + (position.displayLength ?? 1) > adjacent,
  );
  if (following >= 0 && editable[following].display <= adjacent) return;

  const index = following < 0 ? editable.length : following;
  return editable[backward ? index - 1 : index];
}
