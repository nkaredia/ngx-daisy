import { Application, ScrollView, isIOS, type View } from '@nativescript/core';

export interface KeyboardFrame {
  readonly origin: { x: number; y: number };
  readonly size: { width: number; height: number };
}

type Viewport = { width: number; height: number };
interface KeyboardCoordinateView {
  readonly keyboardLayoutGuide?: { readonly layoutFrame: KeyboardFrame };
  convertRectFromCoordinateSpace(frame: KeyboardFrame, space: object): KeyboardFrame;
}
interface KeyboardWindow extends KeyboardCoordinateView {
  readonly screen: { readonly coordinateSpace: object };
}
interface KeyboardLayoutHost extends KeyboardCoordinateView {
  readonly window?: KeyboardWindow;
}
interface NativeEditor extends KeyboardLayoutHost {
  readonly bounds: KeyboardFrame;
  convertRectToView(bounds: KeyboardFrame, view: KeyboardWindow): KeyboardFrame;
}
interface KeyboardNotification {
  readonly object?: { isEqual?(other: object): boolean };
  readonly userInfo?: {
    objectForKey(key: string): { readonly CGRectValue: KeyboardFrame } | undefined;
  };
}

declare const UIKeyboardFrameEndUserInfoKey: string;
declare const UIKeyboardWillChangeFrameNotification: string;
declare const UIKeyboardDidChangeFrameNotification: string;

export function keyboardViewport(
  overlay: View,
  viewport: Viewport,
  pendingFrame?: KeyboardFrame,
): Viewport {
  const nativeView = overlay.ios as KeyboardLayoutHost | undefined;
  const inputCoordinates = nativeView?.window?.screen.coordinateSpace;
  const frame =
    pendingFrame && inputCoordinates
      ? nativeView?.convertRectFromCoordinateSpace(pendingFrame, inputCoordinates)
      : nativeView?.keyboardLayoutGuide?.layoutFrame;
  if (
    !frame ||
    frame.size.height <= 0 ||
    frame.origin.y >= viewport.height ||
    frame.origin.y + frame.size.height <= 0 ||
    frame.origin.x >= viewport.width ||
    frame.origin.x + frame.size.width <= 0
  )
    return viewport;
  return { ...viewport, height: Math.max(0, frame.origin.y) };
}

export function revealKeyboardAnchor(anchor: View, overlap: number): boolean {
  if (overlap <= 0) return false;
  for (let parent = anchor.parent; parent; parent = parent.parent) {
    if (
      !(parent instanceof ScrollView) ||
      !parent.isLoaded ||
      !parent.isScrollEnabled ||
      parent.orientation !== 'vertical'
    )
      continue;
    const offset = Math.max(0, Math.min(parent.verticalOffset + overlap, parent.scrollableHeight));
    if (offset <= parent.verticalOffset) continue;
    parent.scrollToVerticalOffset(offset, false);
    return true;
  }
  return false;
}

export function observeKeyboardFrame(
  anchor: View,
  changed: (frame?: KeyboardFrame) => void,
): () => void {
  const ios = isIOS ? Application.ios : undefined;
  if (!ios || typeof UIKeyboardWillChangeFrameNotification === 'undefined') return () => {};
  const notify = (notification: KeyboardNotification) => {
    const screen = (anchor.ios as KeyboardLayoutHost | undefined)?.window?.screen;
    if (screen && notification.object?.isEqual?.(screen) === false) return;
    changed(notification.userInfo?.objectForKey(UIKeyboardFrameEndUserInfoKey)?.CGRectValue);
  };
  const willChange = ios.addNotificationObserver(UIKeyboardWillChangeFrameNotification, notify);
  const didChange = ios.addNotificationObserver(UIKeyboardDidChangeFrameNotification, notify);
  return () => {
    ios.removeNotificationObserver(willChange, UIKeyboardWillChangeFrameNotification);
    ios.removeNotificationObserver(didChange, UIKeyboardDidChangeFrameNotification);
  };
}

/** Keep a newly focused native editor reachable when the software keyboard opens. */
export function observeKeyboardReveal(anchor: View): () => void {
  if (!isIOS) return () => {};
  let revealed = false;
  const update = (frame?: KeyboardFrame) => {
    const editor = anchor.ios as NativeEditor | undefined;
    const window = editor?.window;
    if (revealed || !editor || !window) return;
    const keyboard = frame
      ? window.convertRectFromCoordinateSpace(frame, window.screen.coordinateSpace)
      : window.keyboardLayoutGuide?.layoutFrame;
    if (!keyboard || keyboard.size.height <= 0) return;
    const field = editor.convertRectToView(editor.bounds, window);
    const right = field.origin.x + field.size.width;
    const keyboardRight = keyboard.origin.x + keyboard.size.width;
    const keyboardBottom = keyboard.origin.y + keyboard.size.height;
    if (
      right <= keyboard.origin.x ||
      field.origin.x >= keyboardRight ||
      field.origin.y >= keyboardBottom
    ) {
      return;
    }
    const overlap = field.origin.y + field.size.height + 12 - keyboard.origin.y;
    revealed = revealKeyboardAnchor(anchor, overlap);
  };
  const disconnect = observeKeyboardFrame(anchor, update);
  update();
  return disconnect;
}
