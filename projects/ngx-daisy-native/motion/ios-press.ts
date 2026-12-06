import type { View } from '@nativescript/core';

interface IOSControl {
  addActionForControlEvents(action: object, events: number): void;
  removeActionForControlEvents(action: object, events: number): void;
}

declare const UIAction: {
  actionWithHandler(handler: () => void): object;
};

// The same UIControl events used by NativeScript's TouchManager for press feedback.
const PRESS = 1 | 16; // TouchDown | TouchDragEnter
const RELEASE = 32 | 64 | 128 | 256; // TouchDragExit | TouchUpInside | TouchUpOutside | TouchCancel

export function bindIOSControlPress(
  view: View,
  down: () => void,
  up: () => void,
): (() => void) | undefined {
  if (typeof UIAction === 'undefined' || typeof UIAction.actionWithHandler !== 'function') {
    return undefined;
  }
  const control = view.ios as IOSControl | undefined;
  if (
    typeof control?.addActionForControlEvents !== 'function' ||
    typeof control.removeActionForControlEvents !== 'function'
  ) {
    return undefined;
  }

  // NativeScript's generic touch recognizer forwards touches to its UIView,
  // which otherwise allows UIButton to process the same touch more than once.
  const press = UIAction.actionWithHandler(down);
  const release = UIAction.actionWithHandler(up);
  control.addActionForControlEvents(press, PRESS);
  control.addActionForControlEvents(release, RELEASE);
  return () => {
    control.removeActionForControlEvents(press, PRESS);
    control.removeActionForControlEvents(release, RELEASE);
  };
}
