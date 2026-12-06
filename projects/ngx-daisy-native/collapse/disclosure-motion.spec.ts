import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { View } from '@nativescript/core';
import { DSY_MOTION_CONFIG } from '@ngx-daisy/native/motion';
import { bindDisclosureMotion } from './disclosure-motion';

const frame = vi.hoisted(() => ({
  next: 0,
  pending: new Map<number, (time: number) => void>(),
}));
vi.mock('@nativescript/core', () => ({
  isIOS: true,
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
vi.mock('@nativescript/core/animation-frame', () => ({
  requestAnimationFrame(callback: (time: number) => void) {
    const id = ++frame.next;
    frame.pending.set(id, callback);
    return id;
  },
  cancelAnimationFrame(id: number) {
    frame.pending.delete(id);
  },
}));

function advance(time: number): void {
  const pending = [...frame.pending.values()];
  frame.pending.clear();
  for (const callback of pending) callback(time);
}

function setup(config = {}) {
  frame.pending.clear();
  const hostListeners = new Map<string, () => void>();
  const host = {
    isLoaded: true,
    on: (event: string, listener: () => void) => hostListeners.set(event, listener),
    off: (event: string) => hostListeners.delete(event),
    getActualSize: () => ({ width: 220, height: 44 }),
  };
  const clip = {
    height: 'auto' as 'auto' | number,
    visibility: 'collapse',
    getActualSize: () => ({ width: 220, height: clip.height === 'auto' ? 104 : clip.height }),
  };
  const body = { measure: vi.fn(), getMeasuredHeight: () => 104 };
  const beforeClose = vi.fn();
  const opened = signal(false);
  TestBed.configureTestingModule({ providers: [{ provide: DSY_MOTION_CONFIG, useValue: config }] });
  const retained = TestBed.runInInjectionContext(() =>
    bindDisclosureMotion(
      host as unknown as View,
      () => clip as unknown as View,
      () => body as unknown as View,
      opened,
      beforeClose,
    ),
  );
  TestBed.tick();
  return { clip, body, opened, retained, hostListeners, beforeClose };
}

afterEach(() => vi.unstubAllGlobals());

it('animates the measured height and reverses an active exit without hiding reopened content', () => {
  const { clip, body, opened, retained, beforeClose } = setup();
  expect(retained()).toBe(false);
  opened.set(true);
  TestBed.tick();
  expect(body.measure).toHaveBeenCalledWith(220, 0);
  expect(retained()).toBe(true);
  expect(clip.height).toBe(0);
  advance(95);
  advance(100);
  advance(200);
  expect(clip.height).toBeCloseTo(91);
  advance(300);
  expect(clip.height).toBe('auto');

  opened.set(false);
  TestBed.tick();
  expect(beforeClose).toHaveBeenCalledOnce();
  expect(retained()).toBe(true);
  advance(305);
  advance(310);
  advance(360);
  const partial = clip.height as number;
  expect(partial).toBeGreaterThan(0);
  expect(partial).toBeLessThan(104);
  opened.set(true);
  TestBed.tick();
  expect(clip.height).toBe(partial);
  advance(370);
  advance(380);
  advance(580);
  expect(clip.height).toBe('auto');
  expect(clip.visibility).toBe('visible');
  expect(retained()).toBe(true);
});

it('applies reduced motion immediately and cancels scheduled frames on unload', () => {
  let reduced = true;
  vi.stubGlobal('UIAccessibilityIsReduceMotionEnabled', () => reduced);
  const { clip, opened, retained, hostListeners } = setup();
  opened.set(true);
  TestBed.tick();
  expect(clip.height).toBe('auto');
  expect(retained()).toBe(true);
  expect(frame.pending.size).toBe(0);
  opened.set(false);
  TestBed.tick();
  expect(clip.visibility).toBe('collapse');
  expect(retained()).toBe(false);

  reduced = false;
  opened.set(true);
  TestBed.tick();
  expect(frame.pending.size).toBe(1);
  hostListeners.get('unloaded')!();
  TestBed.tick();
  expect(frame.pending.size).toBe(0);
  expect(clip.height).toBe('auto');
});
