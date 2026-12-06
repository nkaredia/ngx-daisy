import { ScrollView, type View } from '@nativescript/core';
import { keyboardViewport, observeKeyboardReveal, revealKeyboardAnchor } from './keyboard-viewport';
import { positionPopover } from '../popover/position';

vi.mock('@nativescript/core', () => ({
  Application: {},
  isIOS: true,
  ScrollView: class {
    readonly isLoaded = true;
    readonly isScrollEnabled = true;
    readonly orientation = 'vertical';
    readonly verticalOffset = 30;
    readonly scrollableHeight = 180;
    readonly scrollToVerticalOffset = vi.fn();
  },
}));

it('flips an anchored suggestions list above its editor when the keyboard covers the space below', () => {
  const viewport = { width: 400, height: 780 };
  const overlay = {
    ios: {
      keyboardLayoutGuide: {
        layoutFrame: { origin: { x: 0, y: 520 }, size: { width: 400, height: 260 } },
      },
    },
  } as View;
  const available = keyboardViewport(overlay, viewport);
  const anchor = { x: 24, y: 418, width: 352, height: 44 };
  expect(positionPopover(anchor, viewport, { contentHeight: 180 }).side).toBe('bottom');
  const suggestions = positionPopover(anchor, available, { contentHeight: 180 });
  expect(available.height).toBe(520);
  expect(suggestions.side).toBe('top');
  expect(suggestions.top + 180).toBeLessThan(anchor.y);
});

it('converts the pending end frame from screen space and ignores frames outside the overlay', () => {
  const coordinates = {};
  const viewport = { width: 400, height: 780 };
  const frame = { origin: { x: 0, y: 570 }, size: { width: 400, height: 250 } };
  const convert = vi.fn(() => ({
    ...frame,
    origin: { x: 0, y: 530 },
  }));
  const overlay = {
    ios: {
      convertRectFromCoordinateSpace: convert,
      window: { screen: { coordinateSpace: coordinates } },
    },
  } as View;
  expect(keyboardViewport(overlay, viewport, frame).height).toBe(530);
  expect(convert).toHaveBeenCalledWith(frame, coordinates);
  convert.mockReturnValueOnce({ ...frame, origin: { x: 0, y: 820 } });
  expect(keyboardViewport(overlay, viewport, frame)).toBe(viewport);
});

it('reveals a focused editor under the keyboard without scrolling beyond the content', () => {
  const scroll = new ScrollView();
  const horizontal = Object.assign(new ScrollView(), { orientation: 'horizontal', parent: scroll });
  const detached = Object.assign(new ScrollView(), { isLoaded: false, parent: horizontal });
  const anchor = { parent: detached } as unknown as View;
  expect(revealKeyboardAnchor(anchor, 0)).toBe(false);
  expect(scroll.scrollToVerticalOffset).not.toHaveBeenCalled();
  expect(revealKeyboardAnchor(anchor, 128)).toBe(true);
  expect(scroll.scrollToVerticalOffset).toHaveBeenLastCalledWith(158, false);
  expect(revealKeyboardAnchor(anchor, 299)).toBe(true);
  expect(scroll.scrollToVerticalOffset).toHaveBeenLastCalledWith(180, false);
  expect(horizontal.scrollToVerticalOffset).not.toHaveBeenCalled();
  expect(detached.scrollToVerticalOffset).not.toHaveBeenCalled();
});

it('compares the editor and keyboard in the UIKit window even when the editor has no Page', () => {
  const scroll = new ScrollView();
  const window = {
    keyboardLayoutGuide: {
      layoutFrame: { origin: { x: 0, y: 583 }, size: { width: 402, height: 233 } },
    },
  };
  const bounds = { origin: { x: 0, y: 0 }, size: { width: 262, height: 48 } };
  const convertRectToView = vi.fn(() => ({ ...bounds, origin: { x: 70, y: 728 } }));
  const editor = { parent: scroll, ios: { bounds, window, convertRectToView } } as unknown as View;

  observeKeyboardReveal(editor)();

  expect(convertRectToView).toHaveBeenCalledWith(bounds, window);
  expect(scroll.scrollToVerticalOffset).toHaveBeenCalledExactlyOnceWith(180, false);
});
