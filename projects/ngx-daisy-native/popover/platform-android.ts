import { Color, Utils } from '@nativescript/core';
import { DSY_LIGHT_THEME, resolveNativeTheme } from '@ngx-daisy/native/theme';
import type { PlatformPopover, PlatformPopoverOptions } from './platform-popover';
import { positionPopover } from './position';

interface NativeRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface NativeDrawable {
  setColor(color: number): void;
  setCornerRadius(radius: number): void;
}

interface AttachListener {
  onViewAttachedToWindow(): void;
  onViewDetachedFromWindow(): void;
}

interface LayoutListener {
  onGlobalLayout(): void;
}

interface LayoutObserver {
  addOnGlobalLayoutListener(listener: LayoutListener): void;
  removeOnGlobalLayoutListener(listener: LayoutListener): void;
  isAlive(): boolean;
}

interface NativeView {
  getContext(): object;
  getLayoutDirection(): number;
  getViewTreeObserver(): LayoutObserver;
  getWindowVisibleDisplayFrame(frame: NativeRect): void;
  isAttachedToWindow(): boolean;
  addOnAttachStateChangeListener(listener: AttachListener): void;
  removeOnAttachStateChangeListener(listener: AttachListener): void;
}

interface KeyEvent {
  getAction(): number;
  getKeyCode(): number;
}

interface NativeHost extends NativeView {
  addView(view: NativeView, params: object): void;
  removeView(view: NativeView): void;
  setFocusableInTouchMode(focusable: boolean): void;
  super: { dispatchKeyEvent(event: KeyEvent): boolean };
}

interface NativePopup {
  getElevation(): number;
  isShowing(): boolean;
  setAnimationStyle(style: number): void;
  setBackgroundDrawable(drawable: NativeDrawable): void;
  setContentView(view: NativeHost | null): void;
  setElevation(elevation: number): void;
  setEnterTransition(transition: null): void;
  setExitTransition(transition: null): void;
  setFocusable(focusable: boolean): void;
  setHeight(height: number): void;
  setOnDismissListener(listener: { onDismiss(): void } | null): void;
  setOutsideTouchable(touchable: boolean): void;
  setOverlapAnchor(overlap: boolean): void;
  setSoftInputMode(mode: number): void;
  setWidth(width: number): void;
  showAsDropDown(anchor: NativeView, x: number, y: number, gravity: number): void;
  update(): void;
  update(anchor: NativeView, x: number, y: number, width: number, height: number): void;
  dismiss(): void;
}

type HostConstructor = new (context: object) => NativeHost;

declare const android: {
  graphics: {
    Rect: new () => NativeRect;
    drawable: { GradientDrawable: new () => NativeDrawable };
  };
  view: {
    Gravity: { LEFT: number };
    KeyEvent: { KEYCODE_ESCAPE: number; ACTION_UP: number };
    View: {
      LAYOUT_DIRECTION_RTL: number;
      OnAttachStateChangeListener: new (implementation: AttachListener) => AttachListener;
    };
    ViewGroup: { LayoutParams: { MATCH_PARENT: number } };
    ViewTreeObserver: {
      OnGlobalLayoutListener: new (implementation: LayoutListener) => LayoutListener;
    };
    WindowManager: { LayoutParams: { SOFT_INPUT_ADJUST_RESIZE: number } };
  };
  widget: {
    FrameLayout: {
      LayoutParams: new (width: number, height: number) => object;
      extend(name: string, implementation: object): HostConstructor;
    };
    PopupWindow: {
      new (context: object): NativePopup;
      OnDismissListener: new (implementation: { onDismiss(): void }) => { onDismiss(): void };
    };
  };
};

let hostConstructor: HostConstructor | undefined;
const escapeHandlers = new WeakMap<NativeHost, () => void>();

function createHost(context: object): NativeHost {
  // New Android releases handle Escape in PopupWindow itself. Older versions
  // need a native ancestor so focused controls can also dismiss the popup.
  hostConstructor ??= android.widget.FrameLayout.extend('DsyPopoverContentHost', {
    dispatchKeyEvent(this: NativeHost, event: KeyEvent): boolean {
      if (event.getKeyCode() !== android.view.KeyEvent.KEYCODE_ESCAPE)
        return this.super.dispatchKeyEvent(event);
      if (event.getAction() === android.view.KeyEvent.ACTION_UP) escapeHandlers.get(this)?.();
      return true;
    },
  });
  return new hostConstructor(context);
}

interface WindowPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

const px = (dip: number) => Math.round(Utils.layout.toDevicePixels(dip));
const dip = (px: number) => Utils.layout.toDeviceIndependentPixels(px);

function measureWindow(
  { anchor, view, config, measureContentHeight }: PlatformPopoverOptions,
  nativeAnchor: NativeView,
): WindowPosition | undefined {
  const frame = new android.graphics.Rect();
  nativeAnchor.getWindowVisibleDisplayFrame(frame);
  const location = anchor.getLocationOnScreen();
  const size = anchor.getActualSize();
  if (
    !location ||
    !size.width ||
    !size.height ||
    frame.right <= frame.left ||
    frame.bottom <= frame.top
  )
    return undefined;

  const rect = { x: location.x - dip(frame.left), y: location.y - dip(frame.top), ...size };
  const viewport = { width: dip(frame.right - frame.left), height: dip(frame.bottom - frame.top) };
  const direction = nativeAnchor.getLayoutDirection();
  const align =
    direction === android.view.View.LAYOUT_DIRECTION_RTL
      ? config.align === 'end'
        ? 'start'
        : 'end'
      : config.align;
  const bounds = positionPopover(rect, viewport, { ...config, align });
  const width = Math.max(1, px(bounds.width));
  const contentHeight = measureContentHeight?.(bounds.width);
  if (!contentHeight) {
    view.measure(
      Utils.layout.makeMeasureSpec(width, Utils.layout.EXACTLY),
      Utils.layout.makeMeasureSpec(Math.max(1, px(bounds.maxHeight)), Utils.layout.AT_MOST),
    );
  }
  const desiredHeight = contentHeight ? px(contentHeight) : view.getMeasuredHeight();
  const position = positionPopover(rect, viewport, {
    ...config,
    align,
    contentHeight: dip(desiredHeight),
  });
  return {
    x: px(position.left - rect.x),
    y: px(position.top - rect.y - rect.height),
    width,
    height: Math.max(1, Math.min(desiredHeight, px(position.maxHeight))),
  };
}

export function createAndroidPopover(options: PlatformPopoverOptions): PlatformPopover {
  const { anchor, view, config, animated, dismiss } = options;
  const anchorView = anchor.android as NativeView | undefined;
  if (!anchorView?.isAttachedToWindow()) throw new Error('The Android popover anchor is detached.');
  const nativeAnchor = anchorView;
  const context = nativeAnchor.getContext();
  const popup = new android.widget.PopupWindow(context);
  const background = new android.graphics.drawable.GradientDrawable();
  const host = createHost(context);

  let nativeView: NativeView | undefined;
  let position: WindowPosition | undefined;
  let previousTheme: typeof DSY_LIGHT_THEME | undefined;
  let hostLayout: LayoutObserver | undefined;
  let anchorLayout: LayoutObserver | undefined;
  let shown: Promise<void> | undefined;
  let closing = false;
  let disposed = false;
  let dismissNotified = false;
  let repositionQueued = false;
  let resolveShown: (() => void) | undefined;
  let rejectShown: ((error: unknown) => void) | undefined;
  let resolveClosed!: () => void;
  const closed = new Promise<void>((resolve) => (resolveClosed = resolve));

  function notifyDismissal(): void {
    if (closing || dismissNotified) return;
    dismissNotified = true;
    dismiss();
  }

  function applyTheme(): void {
    const theme =
      (typeof config.theme === 'function' ? config.theme() : config.theme) ?? DSY_LIGHT_THEME;
    if (theme === previousTheme) return;
    previousTheme = theme;
    const { tokens } = resolveNativeTheme(theme);
    const color = new Color(tokens['--color-base-100']);
    background.setColor(new Color(255, color.r, color.g, color.b).android);
    background.setCornerRadius(Utils.layout.toDevicePixels(Number(tokens['--radius-box'])));
  }

  function reposition(): void {
    if (closing || !popup.isShowing() || !host.isAttachedToWindow()) return;
    applyTheme();
    const next = measureWindow(options, nativeAnchor);
    if (
      !next ||
      (position &&
        next.x === position.x &&
        next.y === position.y &&
        next.width === position.width &&
        next.height === position.height)
    )
      return;
    position = next;
    popup.update(nativeAnchor, next.x, next.y, next.width, next.height);
  }

  function queueReposition(): void {
    if (repositionQueued) return;
    repositionQueued = true;
    void Promise.resolve().then(() => {
      repositionQueued = false;
      reposition();
    });
  }

  const layoutListener = new android.view.ViewTreeObserver.OnGlobalLayoutListener({
    onGlobalLayout: queueReposition,
  });
  const hostListener = new android.view.View.OnAttachStateChangeListener({
    onViewAttachedToWindow() {
      view._isAddedToNativeVisualTree = true;
      hostLayout = host.getViewTreeObserver();
      hostLayout.addOnGlobalLayoutListener(layoutListener);
      resolveShown?.();
      queueReposition();
    },
    onViewDetachedFromWindow() {
      // WindowManager is still removing the hierarchy during this callback.
      void Promise.resolve().then(() => {
        notifyDismissal();
        teardown();
      });
    },
  });

  function teardown(): void {
    if (disposed) return;
    disposed = true;
    host.removeOnAttachStateChangeListener(hostListener);
    if (hostLayout?.isAlive()) hostLayout.removeOnGlobalLayoutListener(layoutListener);
    if (anchorLayout?.isAlive()) anchorLayout.removeOnGlobalLayoutListener(layoutListener);
    popup.setOnDismissListener(null);
    popup.setContentView(null);
    escapeHandlers.delete(host);
    try {
      if (nativeView) host.removeView(nativeView);
      if (view.isLoaded) view.callUnloaded();
      view._isAddedToNativeVisualTree = false;
      view._tearDownUI(true);
    } finally {
      rejectShown?.(new Error('The Android popover detached before opening.'));
      resolveClosed();
    }
  }

  return {
    show() {
      if (shown) return shown;
      if (closing || disposed) return Promise.reject(new Error('The Android popover is closed.'));
      shown = new Promise<void>((resolve, reject) => {
        resolveShown = resolve;
        rejectShown = reject;
      });
      try {
        view._setupAsRootView(context);
        nativeView = view.android as NativeView;
        const matchParent = android.view.ViewGroup.LayoutParams.MATCH_PARENT;
        host.addView(
          nativeView,
          new android.widget.FrameLayout.LayoutParams(matchParent, matchParent),
        );
        host.setFocusableInTouchMode(true);
        view.callLoaded();
        applyTheme();
        position = measureWindow(options, nativeAnchor);
        if (!position) throw new Error('The Android popover anchor has no visible layout.');

        popup.setBackgroundDrawable(background);
        popup.setElevation(Math.max(popup.getElevation(), px(8)));
        popup.setFocusable(true);
        popup.setOutsideTouchable(true);
        popup.setOverlapAnchor(false);
        popup.setSoftInputMode(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        popup.setContentView(host);
        popup.setWidth(position.width);
        popup.setHeight(position.height);
        if (!animated) {
          popup.setAnimationStyle(0);
          popup.setEnterTransition(null);
          popup.setExitTransition(null);
        }
        host.addOnAttachStateChangeListener(hostListener);
        anchorLayout = nativeAnchor.getViewTreeObserver();
        anchorLayout.addOnGlobalLayoutListener(layoutListener);
        popup.setOnDismissListener(
          new android.widget.PopupWindow.OnDismissListener({
            onDismiss() {
              notifyDismissal();
              if (!host.isAttachedToWindow()) void Promise.resolve().then(teardown);
            },
          }),
        );
        escapeHandlers.set(host, notifyDismissal);
        popup.showAsDropDown(nativeAnchor, position.x, position.y, android.view.Gravity.LEFT);
      } catch (error) {
        rejectShown?.(error);
        closing = true;
        if (popup.isShowing()) popup.dismiss();
        if (!host.isAttachedToWindow()) teardown();
      }
      return shown;
    },
    close(animate) {
      if (closing || disposed) return closed;
      closing = true;
      if (popup.isShowing()) {
        if (!animate && animated) {
          popup.setAnimationStyle(0);
          popup.setExitTransition(null);
          popup.update();
        }
        popup.dismiss();
      }
      if (!host.isAttachedToWindow()) void Promise.resolve().then(teardown);
      return closed;
    },
    reposition,
  };
}
