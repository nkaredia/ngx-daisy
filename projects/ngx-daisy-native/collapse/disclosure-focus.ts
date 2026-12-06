import { isIOS, type View, type ViewBase } from '@nativescript/core';
import { IOSPostAccessibilityNotificationType } from '@nativescript/core/accessibility';

interface IOSResponder {
  readonly isFirstResponder?: boolean;
  readonly accessibilityContainer?: IOSResponder;
  isDescendantOfView?(ancestor: unknown): boolean;
  resignFirstResponder?(): boolean;
}

declare function UIAccessibilityFocusedElement(technology: string | null): IOSResponder | null;

function firstResponder(view: ViewBase): IOSResponder | undefined {
  const responder = (view as View).ios as IOSResponder | undefined;
  if (responder?.isFirstResponder) return responder;
  let result: IOSResponder | undefined;
  view.eachChild((child) => {
    result = firstResponder(child);
    return !result;
  });
  return result;
}

/** Keep editing and accessibility focus out of the panel before it becomes hidden. */
export function restoreDisclosureFocus(panel: View, heading: View | undefined): void {
  if (isIOS) {
    const responder = panel.ios && firstResponder(panel);
    if (responder) {
      responder.resignFirstResponder?.();
      if (heading?.isLoaded && heading.isEnabled) heading.focus();
    }
    if (
      !panel.ios ||
      !heading?.isLoaded ||
      !heading.isEnabled ||
      typeof UIAccessibilityFocusedElement !== 'function'
    )
      return;
    let focused = UIAccessibilityFocusedElement(null);
    const seen = new Set<IOSResponder>();
    while (focused && !seen.has(focused)) {
      if (focused === panel.ios || focused.isDescendantOfView?.(panel.ios)) {
        heading.sendAccessibilityEvent({
          iosNotificationType: IOSPostAccessibilityNotificationType.Layout,
        });
        return;
      }
      seen.add(focused);
      focused = focused.accessibilityContainer ?? null;
    }
  } else {
    const nativePanel = panel.android as
      { hasFocus(): boolean; findFocus(): { clearFocus(): void } | null } | undefined;
    if (!nativePanel?.hasFocus()) return;
    if (!heading?.isLoaded || !heading.isEnabled || !heading.focus())
      nativePanel.findFocus()?.clearFocus();
  }
}

/** Android ViewGroup focus is separate from its pointer interaction flag. */
export function blockDisclosureFocus(panel: View): () => void {
  const nativePanel = panel.android as
    | {
        getDescendantFocusability?(): number;
        setDescendantFocusability?(focusability: number): void;
      }
    | undefined;
  const previous = nativePanel?.getDescendantFocusability?.();
  if (previous === undefined) return () => {};
  nativePanel?.setDescendantFocusability?.(0x60000); // FOCUS_BLOCK_DESCENDANTS
  return () => nativePanel?.setDescendantFocusability?.(previous);
}
