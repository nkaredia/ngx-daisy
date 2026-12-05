import { Utils, View } from '@nativescript/core';
import type { PlatformPopover, PlatformPopoverOptions } from './platform-popover';
import { positionPopover } from './position';

interface IOSSize {
  width: number;
  height: number;
}

interface IOSRect {
  origin: { x: number; y: number };
  size: IOSSize;
}

interface IOSPopoverAnchor {
  bounds: IOSRect;
  window: IOSWindow | null;
  convertRectToView(rect: IOSRect, view: IOSWindow): IOSRect;
}

interface IOSWindow {
  safeAreaLayoutGuide: { layoutFrame: IOSRect };
}

interface IOSPopoverController {
  delegate: object | null;
  sourceView: IOSPopoverAnchor | null;
  sourceRect: IOSRect;
  permittedArrowDirections: number;
}

interface IOSViewController {
  view: { window: IOSWindow | null; accessibilityViewIsModal: boolean };
  popoverPresentationController: IOSPopoverController | null;
  presentingViewController: object | null;
  preferredContentSize: IOSSize;
  overrideUserInterfaceStyle: number;
  dismissViewControllerAnimatedCompletion(animated: boolean, completion: () => void): void;
}

interface DelegateFactory {
  new: () => object;
}

declare const NSObject: {
  extend(methods: object, options: { name: string; protocols: unknown[] }): DelegateFactory;
};
declare const UIPopoverPresentationControllerDelegate: unknown;
declare const UIAdaptivePresentationControllerDelegate: unknown;
declare function CGRectMake(x: number, y: number, width: number, height: number): IOSRect;
declare function CGSizeMake(width: number, height: number): IOSSize;

const POPOVER_STYLE = 7; // UIModalPresentationStyle.Popover
const NO_ADAPTATION = -1; // UIModalPresentationStyle.None
const ARROW_UP = 1;
const ARROW_DOWN = 2;
const nativeDismissals = new WeakMap<object, () => void>();
let delegateFactory: DelegateFactory | undefined;

function makeDelegate(dismiss: () => void): object {
  delegateFactory ??= NSObject.extend(
    {
      adaptivePresentationStyleForPresentationController: () => NO_ADAPTATION,
      adaptivePresentationStyleForPresentationControllerTraitCollection: () => NO_ADAPTATION,
      presentationControllerDidDismiss(this: object) {
        nativeDismissals.get(this)?.();
      },
      popoverPresentationControllerDidDismissPopover(this: object) {
        nativeDismissals.get(this)?.();
      },
    },
    {
      name: 'DsyPopoverPresentationDelegate',
      protocols: [
        UIPopoverPresentationControllerDelegate,
        UIAdaptivePresentationControllerDelegate,
      ],
    },
  );
  const delegate = delegateFactory.new();
  nativeDismissals.set(delegate, dismiss);
  return delegate;
}

/** Uses UIKit's anchored popover while NativeScript manages the projected view's lifecycle. */
export function createIOSPopover(options: PlatformPopoverOptions): PlatformPopover {
  const { anchor, view, config } = options;
  let controller: IOSViewController | undefined;
  // UIKit retains the delegate weakly.
  let delegate: object | undefined;
  let attached = false;
  let closing = false;
  let ended = false;
  let tearingDown = false;
  let showTask: Promise<void> | undefined;
  let finishShow: ((issue?: Error) => void) | undefined;
  let repositionQueued = false;
  let finishClose!: () => void;
  const closed = new Promise<void>((resolve) => (finishClose = resolve));

  const finish = () => {
    if (ended) return;
    ended = true;
    finishShow?.();
    view.off(View.showingModallyEvent, onShowing);
    view.off(View.shownModallyEvent, onShown);
    view.off(View.closedModallyEvent, finish);
    view.off(View.loadedEvent, updateGeometry);
    view.off(View.unloadedEvent, onUnloaded);
    if (delegate) nativeDismissals.delete(delegate);
    controller = undefined;
    delegate = undefined;
    finishClose();
    if (!closing) options.dismiss();
  };

  function onNativeDismiss(): void {
    // Allow UIKit to release the presentation before asking NativeScript to
    // clear its modal bookkeeping and tear down the hosted view.
    void Promise.resolve().then(() => {
      if (!closing) tearDownView();
    });
  }

  function tearDownView(): void {
    if (ended || tearingDown) return;
    tearingDown = true;
    view.closeModal();
  }

  function onUnloaded(): void {
    void Promise.resolve().then(() => {
      if (!view.isLoaded && !controller?.view.window) onNativeDismiss();
    });
  }

  function updateGeometry(): void {
    const source = anchor.ios as IOSPopoverAnchor | undefined;
    const window = source?.window;
    const popover = controller?.popoverPresentationController;
    if (!source || !window || !popover || !controller || ended || closing) return;

    const bounds = source.bounds;
    const safeArea = window.safeAreaLayoutGuide.layoutFrame;
    const { origin, size } = source.convertRectToView(bounds, window);
    const rect = {
      x: origin.x - safeArea.origin.x,
      y: origin.y - safeArea.origin.y,
      // UIKit geometry exposes these properties through the native bridge.
      width: size.width,
      height: size.height,
    };
    const gap = Number.isFinite(config.gap) ? Math.max(0, config.gap!) : 0;
    // Leave room for the system arrow in addition to an app-specified gap.
    const limits = { ...config, gap: gap + 16 };
    const { width } = positionPopover(rect, safeArea.size, limits);
    const contentHeight = view.isLoaded ? measureContentHeight(view, width) : undefined;
    const position = positionPopover(rect, safeArea.size, { ...limits, contentHeight });
    const height = Math.max(1, Math.min(position.maxHeight, contentHeight ?? position.maxHeight));
    const theme = typeof config.theme === 'function' ? config.theme() : config.theme;
    controller.overrideUserInterfaceStyle = theme?.colorScheme === 'dark' ? 2 : 1;
    const currentSize = controller.preferredContentSize;
    if (currentSize.width !== width || currentSize.height !== height)
      controller.preferredContentSize = CGSizeMake(width, height);

    const above = position.side === 'top';
    popover.permittedArrowDirections =
      config.placement == null || config.placement === 'auto'
        ? ARROW_UP | ARROW_DOWN
        : above
          ? ARROW_DOWN
          : ARROW_UP;
    // UIKit positions the body around the arrow; keep the pointer near the
    // desired start/end while constraining it to the trigger's horizontal span.
    const x =
      bounds.origin.x +
      Math.max(0, Math.min(bounds.size.width, position.left + width / 2 - rect.x));
    popover.sourceView = source;
    popover.sourceRect = CGRectMake(
      x - 0.5,
      bounds.origin.y - gap,
      1,
      bounds.size.height + 2 * gap,
    );
  }

  function onShowing(): void {
    attached = true;
    controller = (view as View & { viewController?: IOSViewController }).viewController;
    const popover = controller?.popoverPresentationController;
    if (!popover || !controller) return;
    delegate = makeDelegate(onNativeDismiss);
    popover.delegate = delegate;
    controller.view.accessibilityViewIsModal = true;
    updateGeometry();
  }

  function onShown(): void {
    const presented = controller?.presentingViewController && delegate;
    finishShow?.(
      presented ? undefined : new Error('UIKit could not present the anchored popover.'),
    );
  }

  function show(): Promise<void> {
    return (showTask ??= new Promise<void>((resolve, reject) => {
      if (ended || !(anchor.ios as IOSPopoverAnchor | undefined)?.window) {
        reject(new Error('A UIKit popover requires an anchor attached to a window.'));
        return;
      }
      finishShow = (issue) => {
        finishShow = undefined;
        if (issue) reject(issue);
        else resolve();
      };
      view.on(View.showingModallyEvent, onShowing);
      view.on(View.shownModallyEvent, onShown);
      view.on(View.closedModallyEvent, finish);
      view.on(View.loadedEvent, updateGeometry);
      view.on(View.unloadedEvent, onUnloaded);
      try {
        anchor.showModal(view, {
          fullscreen: false,
          animated: options.animated,
          // NativeScript's lifecycle API also hosts non-adaptive UIKit popovers.
          // Supplying a size lets this adapter set the preferred size before presentation.
          ios: { presentationStyle: POPOVER_STYLE, width: 1, height: 1 },
        });
        if (!attached) finishShow?.(new Error('The anchor has no available UIKit presenter.'));
      } catch (error) {
        reject(error);
        finishShow = undefined;
      }
    }));
  }

  function close(animated: boolean): Promise<void> {
    if (closing || ended) return closed;
    closing = true;
    const remove = () => {
      if (ended) return;
      if (!attached) finish();
      else if (controller?.presentingViewController && animated !== options.animated)
        controller.dismissViewControllerAnimatedCompletion(animated, tearDownView);
      else tearDownView();
    };
    if (showTask) void showTask.then(remove, remove);
    else remove();
    return closed;
  }

  function reposition(): void {
    if (repositionQueued) return;
    repositionQueued = true;
    void Promise.resolve().then(() => {
      repositionQueued = false;
      updateGeometry();
    });
  }

  return { show, close, reposition };
}

function measureContentHeight(view: View, width: number): number {
  const { layout } = Utils;
  view.measure(
    layout.makeMeasureSpec(layout.toDevicePixels(width), layout.EXACTLY),
    layout.makeMeasureSpec(0, layout.UNSPECIFIED),
  );
  return Math.ceil(layout.toDeviceIndependentPixels(view.getMeasuredHeight()));
}
