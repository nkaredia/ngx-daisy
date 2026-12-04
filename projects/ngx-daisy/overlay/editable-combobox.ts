import type { Combobox } from '@angular/aria/combobox';
import type { Listbox } from '@angular/aria/listbox';
import type { CdkConnectedOverlay, ConnectedPosition } from '@angular/cdk/overlay';
import {
  afterNextRender,
  afterRenderEffect,
  DestroyRef,
  inject,
  Renderer2,
  type Signal,
} from '@angular/core';

/** @internal */
export const DSY_EDITABLE_COMBOBOX_POSITIONS: ConnectedPosition[] = [
  { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
  { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
];

interface EditableCombobox {
  readonly combobox: Signal<Combobox>;
  readonly listbox: Signal<Listbox<string> | undefined>;
  readonly overlay: Signal<CdkConnectedOverlay | undefined>;
  readonly composing: Signal<boolean>;
  readonly unavailable: Signal<boolean>;
  readonly expanded: Signal<boolean>;
  readonly close: () => void;
}

/** @internal */
export function injectDsyEditableCombobox({
  combobox,
  listbox,
  overlay,
  composing,
  unavailable,
  expanded,
  close,
}: EditableCombobox): void {
  const renderer = inject(Renderer2);
  const destroyRef = inject(DestroyRef);
  afterNextRender(() => {
    const element = combobox().element;
    // Angular Aria handles input and keydown at the target. Leave these events to the IME.
    const preserveComposition = (event: InputEvent | KeyboardEvent) => {
      if (event.isComposing || composing()) event.stopImmediatePropagation();
    };
    const unlistenInput = renderer.listen(element, 'input', preserveComposition, { capture: true });
    const unlistenKey = renderer.listen(element, 'keydown', preserveComposition, { capture: true });
    // The CDK matches the width on attachment. Keep it matched while the field resizes.
    const resizeObserver =
      typeof ResizeObserver === 'undefined'
        ? undefined
        : new ResizeObserver(() => {
            const ref = overlay()?.overlayRef;
            if (!ref?.hasAttached()) return;
            ref.updateSize({ width: element.getBoundingClientRect().width });
            ref.updatePosition();
          });
    resizeObserver?.observe(element, { box: 'border-box' });
    destroyRef.onDestroy(() => {
      unlistenInput();
      unlistenKey();
      resizeObserver?.disconnect();
    });
  });
  afterRenderEffect({
    write: () => {
      if (unavailable()) close();

      // Aria expands before updating the query. A fast edit can leave the bound value
      // unchanged while Aria's model changed, so reconcile with actual popup visibility.
      const model = combobox().expanded;
      const open = expanded();
      if (model() !== open) model.set(open);
    },
  });
  afterRenderEffect({
    write: () => {
      const popup = listbox();
      if (popup?.activeDescendant()) {
        popup.scrollActiveItemIntoView({ block: 'nearest', inline: 'nearest' });
      }
    },
  });
}
