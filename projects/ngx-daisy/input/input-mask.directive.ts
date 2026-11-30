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
import { applyInputMask, type DsyInputMaskConfig } from './input-mask';

const editableTypes = new Set(['text', 'search', 'tel', 'url', 'password']);

@Directive({ selector: 'input[dsyInputMask]' })
export class DsyInputMask {
  readonly mask = input<DsyInputMaskConfig | null>(null, { alias: 'dsyInputMask' });
  private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private compositionStart?: string;
  private compositionInput?: ReturnType<typeof setTimeout>;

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
          this.compositionStart = this.activeMask() ? this.element.value : undefined;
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
    });
  }

  private activeMask(): DsyInputMaskConfig | null {
    const element = this.element;
    return !element.matches(':disabled') && !element.readOnly && editableTypes.has(element.type)
      ? this.mask()
      : null;
  }

  private onInput(event: InputEvent): void {
    clearTimeout(this.compositionInput);
    const mask = this.activeMask();
    if (!mask) return;
    if (this.compositionStart !== undefined || event.isComposing) {
      // The native editor keeps the draft. Forms receive only the committed, formatted text.
      event.stopImmediatePropagation();
      return;
    }
    this.normalize(mask);
  }

  private endComposition(accessorCommits: boolean): void {
    const previous = this.compositionStart;
    this.compositionStart = undefined;
    const mask = this.activeMask();
    if (!mask) return;
    this.normalize(mask);
    if (accessorCommits || previous === this.element.value) return;
    // Some browsers send the commit input before compositionend and some after it.
    this.compositionInput = setTimeout(() => {
      if (this.activeMask()) this.emitInput('insertCompositionText');
    });
  }

  private beforeInput(event: InputEvent): void {
    const backward = event.inputType === 'deleteContentBackward';
    const forward = event.inputType === 'deleteContentForward';
    const mask = this.activeMask();
    if (
      !mask ||
      !event.cancelable ||
      event.defaultPrevented ||
      event.isComposing ||
      this.compositionStart !== undefined ||
      (!backward && !forward)
    )
      return;

    const { selectionStart, selectionEnd, value } = this.element;
    if (selectionStart === null || selectionStart !== selectionEnd) return;
    const adjacent = selectionStart - (backward ? 1 : 0);
    if (adjacent < 0 || adjacent >= value.length) return;
    const { text, positions } = applyInputMask(value, mask);
    if (value !== text) return;
    const following = positions.findIndex((position) => position.display >= adjacent);
    if (positions[following]?.display === adjacent) return;

    const index = following < 0 ? positions.length : following;
    const target = positions[backward ? index - 1 : index];
    if (!target) return;
    event.preventDefault();
    // Delete the data character next to the literal. The formatter rebuilds the pattern.
    this.element.setRangeText('', target.display, target.display + 1, 'end');
    this.emitInput(event.inputType);
  }

  private normalize(mask: DsyInputMaskConfig): void {
    const element = this.element;
    const { value, selectionStart, selectionEnd, selectionDirection } = element;
    const { text, positions } = applyInputMask(value, mask);
    if (text === value) return;
    element.value = text;
    if (selectionStart === null || selectionEnd === null) return;

    const toDisplay = (offset: number) => {
      if (offset >= value.length) return text.length;
      const following = positions.findIndex((position) => position.source >= offset);
      const index = following < 0 ? positions.length : following;
      const previous = positions[index - 1];
      const next = positions[index];
      const previousEnd = previous ? previous.display + 1 : 0;
      const previousSourceEnd = previous ? previous.source + 1 : 0;
      return Math.min(previousEnd + offset - previousSourceEnd, next?.display ?? text.length);
    };
    element.setSelectionRange(
      toDisplay(selectionStart),
      toDisplay(selectionEnd),
      selectionDirection ?? 'none',
    );
  }

  private emitInput(inputType: string): void {
    this.element.dispatchEvent(
      new InputEvent('input', { bubbles: true, composed: true, inputType }),
    );
  }
}
