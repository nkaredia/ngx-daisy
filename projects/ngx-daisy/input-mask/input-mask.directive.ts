import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Directive,
  ElementRef,
  PLATFORM_ID,
  Renderer2,
  computed,
  inject,
  input,
} from '@angular/core';
import { COMPOSITION_BUFFER_MODE, NgControl } from '@angular/forms';
import { FormField } from '@angular/forms/signals';
import {
  applyDsyInputMaskEdit,
  findDsyInputMaskLiteralDeletion,
  type DsyInputMaskState,
} from './edit';
import type { DsyInputMaskEdit, DsyInputMaskFormatter } from './formatter';

const editableTypes = new Set(['text', 'textarea', 'search', 'tel', 'url', 'password']);

interface EditSnapshot extends DsyInputMaskState {
  readonly selectionDirection: HTMLInputElement['selectionDirection'];
}

@Directive()
export abstract class DsyInputMaskBase<Config> {
  readonly mask = input<Config | null>(null, { alias: 'dsyInputMask' });
  protected abstract formatter(mask: Config): DsyInputMaskFormatter;
  private readonly resolvedMask = computed(() => {
    const mask = this.mask();
    return mask === null ? null : this.formatter(mask);
  });
  private readonly element =
    inject<ElementRef<HTMLInputElement | HTMLTextAreaElement>>(ElementRef).nativeElement;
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

  private activeMask(): DsyInputMaskFormatter | null {
    const element = this.element;
    return !element.matches(':disabled') && !element.readOnly && editableTypes.has(element.type)
      ? this.resolvedMask()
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
    if (mask.acceptsEdit) {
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
            !mask.acceptsEdit(draft, {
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

    const target = findDsyInputMaskLiteralDeletion(
      { value, selectionStart, selectionEnd },
      mask,
      backward,
    );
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

  private normalize(mask: DsyInputMaskFormatter, previous?: EditSnapshot, inputType = ''): boolean {
    const element = this.element;
    const proposed = this.snapshot();
    const edit: DsyInputMaskEdit | undefined = previous && {
      inputType,
      previousValue: previous.value,
      selectionStart: previous.selectionStart,
      selectionEnd: previous.selectionEnd,
    };
    const result = applyDsyInputMaskEdit(proposed, mask, edit);
    if (result.value !== proposed.value) element.value = result.value;
    if (result.selectionStart !== null && result.selectionEnd !== null) {
      const direction = result.accepted
        ? proposed.selectionDirection
        : previous?.selectionDirection;
      if (
        result.selectionStart !== element.selectionStart ||
        result.selectionEnd !== element.selectionEnd ||
        direction !== element.selectionDirection
      ) {
        element.setSelectionRange(result.selectionStart, result.selectionEnd, direction ?? 'none');
      }
    }
    return result.accepted;
  }

  private emitInput(inputType: string): void {
    this.element.dispatchEvent(
      new InputEvent('input', { bubbles: true, composed: true, inputType }),
    );
  }
}

@Directive({ selector: 'input[dsyInputMask], textarea[dsyInputMask]' })
export class DsyInputMask extends DsyInputMaskBase<DsyInputMaskFormatter> {
  protected override formatter(mask: DsyInputMaskFormatter): DsyInputMaskFormatter {
    return mask;
  }
}
