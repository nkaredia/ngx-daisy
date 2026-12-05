import type { View } from '@nativescript/core';
import { createIOSPopover } from './platform-ios';

vi.mock('@nativescript/core', () => ({
  View: {
    showingModallyEvent: 'showingModally',
    shownModallyEvent: 'shownModally',
    closedModallyEvent: 'closedModally',
    loadedEvent: 'loaded',
    unloadedEvent: 'unloaded',
  },
  Utils: {
    layout: {
      EXACTLY: 1,
      UNSPECIFIED: 0,
      makeMeasureSpec: (size: number) => size,
      toDevicePixels: (size: number) => size,
      toDeviceIndependentPixels: (size: number) => size,
    },
  },
}));

interface Delegate {
  adaptivePresentationStyleForPresentationControllerTraitCollection(): number;
  popoverPresentationControllerDidDismissPopover(): void;
  presentationControllerDidDismiss(): void;
}

function rect(x: number, y: number, width: number, height: number) {
  return { origin: { x, y }, size: { width, height } };
}

function setup(animated = true) {
  vi.stubGlobal('NSObject', {
    extend: (methods: object) => ({ new: () => Object.create(methods) as Delegate }),
  });
  vi.stubGlobal('UIPopoverPresentationControllerDelegate', {});
  vi.stubGlobal('UIAdaptivePresentationControllerDelegate', {});
  vi.stubGlobal('CGRectMake', rect);
  vi.stubGlobal('CGSizeMake', (width: number, height: number) => ({ width, height }));

  const listeners = new Map<string, () => void>();
  const fire = (event: string) => listeners.get(event)?.();
  const popover = { delegate: undefined as Delegate | undefined };
  const controller = {
    view: { accessibilityViewIsModal: false },
    popoverPresentationController: popover,
    preferredContentSize: { width: 1, height: 1 },
    presentingViewController: {},
    dismissViewControllerAnimatedCompletion: vi.fn(),
  };
  const view = {
    isLoaded: true,
    viewController: controller,
    closeModal: vi.fn(),
    measure: vi.fn(),
    getMeasuredHeight: () => 500,
    on: (event: string, callback: () => void) => listeners.set(event, callback),
    off: (event: string) => listeners.delete(event),
  };
  const anchor = {
    ios: {
      bounds: rect(0, 0, 260, 44),
      window: { safeAreaLayoutGuide: { layoutFrame: rect(0, 48, 400, 720) } },
      convertRectToView: () => ({
        origin: { x: 20, y: 60 },
        size: Object.defineProperties(
          {},
          {
            width: { get: () => 260 },
            height: { get: () => 44 },
          },
        ),
      }),
    },
    showModal: vi.fn(() => fire('showingModally')),
  };
  const dismiss = vi.fn();
  const presenter = createIOSPopover({
    anchor: anchor as unknown as View,
    view: view as unknown as View,
    animated,
    config: { maxHeight: 200 },
    dismiss,
  });
  return { anchor, controller, dismiss, fire, listeners, popover, presenter, view };
}

afterEach(() => vi.unstubAllGlobals());

it('anchors a non-adapting UIKit popover to the trigger and bounds the hosted view', async () => {
  const { presenter, anchor, controller, popover, fire } = setup(false);
  const showing = presenter.show();
  expect(anchor.showModal).toHaveBeenCalledWith(
    expect.any(Object),
    expect.objectContaining({
      animated: false,
      ios: expect.objectContaining({ presentationStyle: 7 }),
    }),
  );
  expect(popover).toMatchObject({ sourceView: anchor.ios });
  expect(
    popover.delegate?.adaptivePresentationStyleForPresentationControllerTraitCollection(),
  ).toBe(-1);
  expect(controller.preferredContentSize).toEqual({ width: 260, height: 200 });
  expect(controller.view.accessibilityViewIsModal).toBe(true);
  fire('shownModally');
  await showing;
});

it('tears down once when UIKit delivers both outside-dismissal delegate callbacks', async () => {
  const { presenter, dismiss, fire, listeners, popover, view } = setup();
  const showing = presenter.show();
  fire('shownModally');
  await showing;
  popover.delegate!.popoverPresentationControllerDidDismissPopover();
  popover.delegate!.presentationControllerDidDismiss();
  await Promise.resolve();
  expect(view.closeModal).toHaveBeenCalledTimes(1);
  expect(dismiss).not.toHaveBeenCalled();
  fire('closedModally');
  expect(dismiss).toHaveBeenCalledTimes(1);
  expect(listeners.size).toBe(0);
});

it('waits for native teardown when closing during entrance with animation disabled', async () => {
  const { presenter, controller, dismiss, fire, view } = setup();
  const showing = presenter.show();
  const closing = presenter.close(false);
  expect(presenter.close(false)).toBe(closing);
  expect(controller.dismissViewControllerAnimatedCompletion).not.toHaveBeenCalled();
  fire('shownModally');
  await showing;
  const [animated, complete] = controller.dismissViewControllerAnimatedCompletion.mock.calls[0];
  expect(animated).toBe(false);
  expect(view.closeModal).not.toHaveBeenCalled();
  complete();
  expect(view.closeModal).toHaveBeenCalledTimes(1);
  fire('closedModally');
  await closing;
  expect(dismiss).not.toHaveBeenCalled();
});
