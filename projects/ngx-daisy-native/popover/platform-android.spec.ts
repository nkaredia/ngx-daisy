import type { View } from '@nativescript/core';
import { createAndroidPopover } from './platform-android';

vi.mock('@nativescript/core', () => ({
  Color: class Color {
    readonly r = 255;
    readonly g = 255;
    readonly b = 255;
    readonly android: number;
    constructor(alpha: string | number) {
      this.android = typeof alpha === 'number' ? (alpha << 24) | 0xffffff : 0;
    }
  },
  Utils: {
    layout: {
      toDevicePixels: (value: number) => value,
      toDeviceIndependentPixels: (value: number) => value,
      makeMeasureSpec: (size: number) => size,
      EXACTLY: 1,
      AT_MOST: 2,
    },
  },
}));
function nativeListener<T>(implementation: T): T {
  return implementation;
}

function nativeObject<T>(value: T) {
  return function () {
    return value;
  };
}

it('keeps Angular content loaded between native dismissal and actual detach', async () => {
  const dismiss = vi.fn();
  const unload = vi.fn();
  const tearDown = vi.fn();
  const observer = {
    isAlive: () => true,
    addOnGlobalLayoutListener: vi.fn(),
    removeOnGlobalLayoutListener: vi.fn(),
  };
  let attached = false;
  let showing = false;
  let onDismiss: (() => void) | undefined;
  let attachListener!: { onViewAttachedToWindow(): void; onViewDetachedFromWindow(): void };
  const host = {
    addView: vi.fn(),
    removeView: vi.fn(),
    setFocusableInTouchMode: vi.fn(),
    isAttachedToWindow: () => attached,
    getViewTreeObserver: () => observer,
    addOnAttachStateChangeListener: (listener: typeof attachListener) =>
      (attachListener = listener),
    removeOnAttachStateChangeListener: vi.fn(),
  };
  const popup = {
    getElevation: () => 0,
    setBackgroundDrawable: vi.fn(),
    setElevation: vi.fn(),
    setFocusable: vi.fn(),
    setOutsideTouchable: vi.fn(),
    setOverlapAnchor: vi.fn(),
    setSoftInputMode: vi.fn(),
    setContentView: vi.fn(),
    setWidth: vi.fn(),
    setHeight: vi.fn(),
    showAsDropDown: () => (showing = true),
    isShowing: () => showing,
    setOnDismissListener: (listener: { onDismiss(): void } | null) => {
      onDismiss = listener?.onDismiss;
    },
    dismiss: vi.fn(),
  };
  const background = { setColor: vi.fn(), setCornerRadius: vi.fn() };
  vi.stubGlobal('android', {
    graphics: {
      Rect: class {},
      drawable: { GradientDrawable: nativeObject(background) },
    },
    view: {
      Gravity: { LEFT: 3 },
      View: {
        LAYOUT_DIRECTION_RTL: 1,
        OnAttachStateChangeListener: nativeListener,
      },
      ViewGroup: { LayoutParams: { MATCH_PARENT: -1 } },
      ViewTreeObserver: { OnGlobalLayoutListener: nativeListener },
      WindowManager: { LayoutParams: { SOFT_INPUT_ADJUST_RESIZE: 16 } },
    },
    widget: {
      FrameLayout: { extend: () => nativeObject(host), LayoutParams: class {} },
      PopupWindow: Object.assign(nativeObject(popup), { OnDismissListener: nativeListener }),
    },
  });
  try {
    const anchor = {
      getLocationOnScreen: () => ({ x: 44, y: 80 }),
      getActualSize: () => ({ width: 140, height: 44 }),
      android: {
        isAttachedToWindow: () => true,
        getContext: () => ({}),
        getLayoutDirection: () => 0,
        getViewTreeObserver: () => observer,
        getWindowVisibleDisplayFrame: (frame: object) =>
          Object.assign(frame, { left: 0, top: 0, right: 400, bottom: 640 }),
      },
    };
    const view = {
      android: {},
      _setupAsRootView: vi.fn(),
      _tearDownUI: tearDown,
      isLoaded: true,
      callLoaded: vi.fn(),
      callUnloaded: unload,
      measure: vi.fn(),
      getMeasuredHeight: () => 130,
    };
    const presenter = createAndroidPopover({
      anchor: anchor as unknown as View,
      view: view as unknown as View,
      config: {},
      animated: true,
      dismiss,
    });
    const opened = vi.fn();
    const shown = presenter.show().then(opened);
    await Promise.resolve();
    expect(opened).not.toHaveBeenCalled();

    attached = true;
    attachListener.onViewAttachedToWindow();
    await shown;
    expect(opened).toHaveBeenCalledOnce();
    expect(background.setColor).toHaveBeenCalledWith(-1);
    expect(background.setCornerRadius).toHaveBeenCalledWith(8);
    expect(popup.setBackgroundDrawable).toHaveBeenCalledWith(background);

    showing = false;
    onDismiss?.();
    expect(dismiss).toHaveBeenCalledOnce();
    const firstClose = presenter.close(true);
    expect(presenter.close(false)).toBe(firstClose);
    expect(unload).not.toHaveBeenCalled();

    attached = false;
    attachListener.onViewDetachedFromWindow();
    await firstClose;
    expect(dismiss).toHaveBeenCalledOnce();
    expect(popup.dismiss).not.toHaveBeenCalled();
    expect(unload).toHaveBeenCalledOnce();
    expect(tearDown).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
