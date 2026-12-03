import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  Renderer2,
  inject,
  input,
} from '@angular/core';
import { COMPOSITION_BUFFER_MODE, NgControl } from '@angular/forms';
import { FormField } from '@angular/forms/signals';
import type { DsyInputMaskEdit, DsyInputMaskFormatter, DsyInputMaskResult } from './formatter';

const editableTypes = new Set(['text', 'search', 'tel', 'url', 'password']);

interface EditSnapshot {
  readonly value: string;
  readonly selectionStart: number | null;
  readonly selectionEnd: number | null;
  readonly selectionDirection: HTMLInputElement['selectionDirection'];
}

@Directive()
export abstract class DsyInputMaskBase<Config> {
  readonly mask = input<Config | null>(null, { alias: 'dsyInputMask' });
  protected abstract format(
    value: string,
    mask: Config,
    edit?: DsyInputMaskEdit,
  ): DsyInputMaskResult;
  protected formatter(_mask: Config): DsyInputMaskFormatter | undefined {
    return undefined;
  }
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private compositionStart?: EditSnapshot;
  private compositionInput?: ReturnType<typeof setTimeout>;
  private editStart?: EditSnapshot;
  private editExpiry?: ReturnType<typeof setTimeout>;

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const renderer = inject(Renderer2);
    const ngControl = inject(NgControl, { self: true, optional: true });
    const signalField = inject(FormField, { self: true, optional: true });
    const bufferMode = inject(COMPOSITION_BUFFER_MODE, { optional: true });
    const defaultBuffer = !/android (\d+)/i.test(
      this.element.ownerDocument.defaultView?.navigator.userAgent ?? '',
    );
    const accessorCommitsComposition = !!ngControl && !signalField && (bufferMode ?? defaultBuffer);

    // Run before Angular's native input listeners read the edited value.
    const capture = { capture: true };
    const cleanup = [
      renderer.listen(
        this.element,
        'beforeinput',
        (event: InputEvent) => this.beforeInput(event),
        capture,
      ),
      renderer.listen(this.element, 'input', (event: InputEvent) => this.onInput(event), capture),
      renderer.listen(
        this.element,
        'compositionstart',
        () => {
          this.compositionStart = this.activeMask() ? this.snapshot() : undefined;
        },
        capture,
      ),
      renderer.listen(
        this.element,
        'compositionend',
        () => this.endComposition(accessorCommitsComposition),
        capture,
      ),
    ];
    inject(DestroyRef).onDestroy(() => {
      for (const unlisten of cleanup) unlisten();
      clearTimeout(this.compositionInput);
      clearTimeout(this.editExpiry);
    });
  }

  private activeMask(): Config | null {
    const element = this.element;
    return !element.matches(':disabled') && !element.readOnly && editableTypes.has(element.type)
      ? this.mask()
      : null;
  }

  private onInput(event: InputEvent): void {
    clearTimeout(this.compositionInput);
    clearTimeout(this.editExpiry);
    const previous = this.editStart;
    this.editStart = undefined;
    const mask = this.activeMask();
    if (!mask) return;
    if (this.compositionStart !== undefined || event.isComposing) {
      // The native editor keeps the draft. Forms receive only the committed, formatted text.
      event.stopImmediatePropagation();
      return;
    }
    if (!this.normalize(mask, previous, event.inputType)) {
      event.stopImmediatePropagation();
    }
  }

  private endComposition(accessorCommits: boolean): void {
    const previous = this.compositionStart;
    this.compositionStart = undefined;
    const mask = this.activeMask();
    if (!mask) return;
    if (!this.normalize(mask, previous, 'insertCompositionText')) return;
    if (accessorCommits || previous?.value === this.element.value) return;
    // Some browsers send the commit input before compositionend and some after it.
    this.compositionInput = setTimeout(() => {
      if (this.activeMask()) this.emitInput('insertCompositionText');
    });
  }

  private beforeInput(event: InputEvent): void {
    const backward = event.inputType === 'deleteContentBackward';
    const forward = event.inputType === 'deleteContentForward';
    const mask = this.activeMask();
    if (!mask || event.defaultPrevented || event.isComposing || this.compositionStart !== undefined)
      return;

    const { selectionStart, selectionEnd, value } = this.element;
    const formatter = this.formatter(mask);
    if (formatter?.acceptsEdit) {
      if (
        event.cancelable &&
        selectionStart !== null &&
        selectionEnd !== null &&
        (event.inputType === 'insertText' || event.inputType === 'insertFromPaste')
      ) {
        const inserted = event.data ?? event.dataTransfer?.getData('text/plain');
        if (inserted !== undefined) {
          const draft = value.slice(0, selectionStart) + inserted + value.slice(selectionEnd);
          if (
            !formatter.acceptsEdit(draft, {
              inputType: event.inputType,
              previousValue: value,
              selectionStart,
              selectionEnd,
            })
          ) {
            event.preventDefault();
            return;
          }
        }
      }

      // Some editors do not provide the proposed text before modifying the input.
      this.editStart = this.snapshot();
      clearTimeout(this.editExpiry);
      this.editExpiry = setTimeout(() => (this.editStart = undefined));
    }
    if (!event.cancelable || (!backward && !forward)) return;

    if (selectionStart === null || selectionStart !== selectionEnd) return;
    const adjacent = selectionStart - (backward ? 1 : 0);
    if (adjacent < 0 || adjacent >= value.length) return;
    const { text, positions } = this.format(value, mask);
    if (value !== text) return;
    const editable = [...positions].sort((a, b) => a.display - b.display);
    const following = editable.findIndex(
      (position) => position.display + (position.displayLength ?? 1) > adjacent,
    );
    if (following >= 0 && editable[following].display <= adjacent) return;

    const index = following < 0 ? editable.length : following;
    const target = editable[backward ? index - 1 : index];
    if (!target) return;
    event.preventDefault();
    // Delete the data character next to the literal. The formatter rebuilds the pattern.
    this.element.setRangeText(
      '',
      target.display,
      target.display + (target.displayLength ?? 1),
      'end',
    );
    this.emitInput(event.inputType);
  }

  private snapshot(): EditSnapshot {
    const { value, selectionStart, selectionEnd, selectionDirection } = this.element;
    return { value, selectionStart, selectionEnd, selectionDirection };
  }

  private normalize(mask: Config, previous?: EditSnapshot, inputType = ''): boolean {
    const element = this.element;
    const { value, selectionStart, selectionEnd, selectionDirection } = element;
    const formatter = previous && this.formatter(mask);
    const edit: DsyInputMaskEdit | undefined = previous && {
      inputType,
      previousValue: previous.value,
      selectionStart: previous.selectionStart,
      selectionEnd: previous.selectionEnd,
    };
    if (previous && formatter?.acceptsEdit && !formatter.acceptsEdit(value, edit)) {
      // Deletion can repair a malformed value written by the form before editing began.
      if (inputType.startsWith('delete') && !formatter.acceptsEdit(previous.value)) return true;
      element.value = previous.value;
      if (previous.selectionStart !== null && previous.selectionEnd !== null) {
        element.setSelectionRange(
          previous.selectionStart,
          previous.selectionEnd,
          previous.selectionDirection ?? 'none',
        );
      }
      return false;
    }
    const { text, positions, caretEnd = text.length } = this.format(value, mask, edit);
    if (text === value) return true;
    element.value = text;
    if (selectionStart === null || selectionEnd === null) return true;

    const editable = [...positions].sort((a, b) => a.source - b.source);
    const toDisplay = (offset: number) => {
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
    element.setSelectionRange(
      toDisplay(selectionStart),
      toDisplay(selectionEnd),
      selectionDirection ?? 'none',
    );
    return true;
  }

  private emitInput(inputType: string): void {
    this.element.dispatchEvent(
      new InputEvent('input', { bubbles: true, composed: true, inputType }),
    );
  }
}

@Directive({ selector: 'input[dsyInputMask]' })
export class DsyInputMask extends DsyInputMaskBase<DsyInputMaskFormatter> {
  protected override formatter(mask: DsyInputMaskFormatter): DsyInputMaskFormatter {
    return mask;
  }

  protected override format(
    value: string,
    mask: DsyInputMaskFormatter,
    edit?: DsyInputMaskEdit,
  ): DsyInputMaskResult {
    return mask.format(value, edit);
  }
}
