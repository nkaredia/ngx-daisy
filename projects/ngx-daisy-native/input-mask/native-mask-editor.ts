import {
  applyDsyInputMaskEdit,
  findDsyInputMaskLiteralDeletion,
  type DsyInputMaskAppliedEdit,
  type DsyInputMaskState,
} from '@ngx-daisy/core/input-mask';
import type { DsyInputMaskEdit, DsyInputMaskFormatter } from '@ngx-daisy/core/input-mask';

export interface NativeTextSnapshot extends DsyInputMaskState {
  readonly marked: boolean;
}

export interface NativeReplacement {
  readonly start: number;
  readonly length: number;
  readonly text: string;
  readonly inputType?: string;
}

interface ProposedNativeEdit {
  readonly before: NativeTextSnapshot;
  readonly expectedText: string;
  readonly inputType: string;
}

function nativeInputType(before: NativeTextSnapshot, replacement: NativeReplacement): string {
  if (replacement.inputType) return replacement.inputType;
  if (replacement.text || !replacement.length) {
    // A native replacement callback may represent pasting, dictation, or autofill.
    // The existing formatter API uses insertFromPaste for batch inserts.
    return [...replacement.text].length > 1 ? 'insertFromPaste' : 'insertText';
  }
  const { selectionStart, selectionEnd } = before;
  if (selectionStart === null || selectionStart !== selectionEnd) return 'deleteByCut';
  if (replacement.start + replacement.length === selectionStart) return 'deleteContentBackward';
  if (replacement.start === selectionStart) return 'deleteContentForward';
  return 'deleteByCut';
}

function applyReplacement(value: string, replacement: NativeReplacement): string {
  return (
    value.slice(0, replacement.start) +
    replacement.text +
    value.slice(replacement.start + replacement.length)
  );
}

/** Coordinates precommit range metadata with a later, platform-committed native snapshot. */
export class NativeMaskEditor {
  private pending?: ProposedNativeEdit;
  private composingFrom?: NativeTextSnapshot;
  private committed: NativeTextSnapshot;

  constructor(initial: NativeTextSnapshot) {
    this.committed = initial;
  }

  beforeNativeEdit(before: NativeTextSnapshot, replacement: NativeReplacement): void {
    // UIKit positions and mask result positions both count UTF-16 units.
    this.pending = {
      before,
      expectedText: applyReplacement(before.value, replacement),
      inputType: nativeInputType(before, replacement),
    };
  }

  reset(snapshot: NativeTextSnapshot): void {
    this.pending = undefined;
    this.composingFrom = undefined;
    this.committed = snapshot;
  }

  afterNativeEdit(
    snapshot: NativeTextSnapshot,
    mask: DsyInputMaskFormatter,
  ): (DsyInputMaskAppliedEdit & { readonly publish: boolean }) | undefined {
    const pending = this.pending?.expectedText === snapshot.value ? this.pending : undefined;
    this.pending = undefined;
    if (snapshot.marked) {
      this.composingFrom ??= pending?.before ?? this.committed;
      return;
    }

    const composingFrom = this.composingFrom;
    this.composingFrom = undefined;
    const previous = composingFrom ?? pending?.before ?? this.committed;
    const inputType = composingFrom
      ? 'insertCompositionText'
      : (pending?.inputType ?? 'insertReplacementText');
    const edit: DsyInputMaskEdit = {
      inputType,
      previousValue: previous.value,
      selectionStart: previous.selectionStart,
      selectionEnd: previous.selectionEnd,
    };
    let proposal: DsyInputMaskState = snapshot;
    if (inputType === 'deleteContentBackward' || inputType === 'deleteContentForward') {
      const adjacent = findDsyInputMaskLiteralDeletion(
        previous,
        mask,
        inputType === 'deleteContentBackward',
      );
      if (adjacent) {
        proposal = {
          value: applyReplacement(previous.value, {
            start: adjacent.display,
            length: adjacent.displayLength ?? 1,
            text: '',
          }),
          selectionStart: adjacent.display,
          selectionEnd: adjacent.display,
        };
      }
    }
    const result = applyDsyInputMaskEdit(proposal, mask, edit);
    const publish = result.accepted && result.value !== this.committed.value;
    this.committed = { ...result, marked: false };
    return { ...result, publish };
  }
}
