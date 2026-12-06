import { DestroyRef, effect, inject, signal } from '@angular/core';
import { Utils, type View } from '@nativescript/core';
import { cancelAnimationFrame, requestAnimationFrame } from '@nativescript/core/animation-frame';
import { DSY_MOTION_CONFIG, nativeMotionEnabled } from '@ngx-daisy/native/motion';

/** Animate layout height so sibling rows move as the clipped panel reveals its body. */
export function bindDisclosureMotion(
  host: View,
  clipView: () => View | undefined,
  bodyView: () => View | undefined,
  expanded: () => boolean,
  beforeClose: (clip: View) => void,
): () => boolean {
  const config = inject(DSY_MOTION_CONFIG);
  const retained = signal(false);
  const loaded = signal(!!host.isLoaded);
  let previous: boolean | undefined;
  let frame: number | undefined;

  const cancel = () => {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
  };
  const load = () => loaded.set(true);
  const unload = () => {
    cancel();
    loaded.set(false);
  };
  if (typeof host.on === 'function') {
    host.on('loaded', load);
    host.on('unloaded', unload);
  }

  effect((cleanup) => {
    const clip = clipView();
    const body = bodyView();
    const opened = expanded();
    const ready = loaded();
    if (!clip || !body) return;
    cleanup(cancel);

    const initial = previous === undefined;
    const changed = opened !== previous;
    if (!opened && previous) beforeClose(clip);
    previous = opened;
    const settle = () => {
      clip.visibility = opened ? 'visible' : 'collapse';
      clip.height = 'auto';
      retained.set(opened);
    };
    if (initial || !ready || !changed || !nativeMotionEnabled(config)) {
      settle();
      return;
    }

    const width = clip.getActualSize()?.width || host.getActualSize()?.width;
    if (!width) {
      settle();
      return;
    }
    const from =
      typeof clip.height === 'number'
        ? clip.height
        : opened
          ? 0
          : (clip.getActualSize()?.height ?? 0);
    let to = 0;
    if (opened) {
      const { layout } = Utils;
      clip.height = from;
      clip.visibility = 'visible';
      retained.set(true);
      body.measure(
        layout.makeMeasureSpec(Math.round(layout.toDevicePixels(width)), layout.EXACTLY),
        layout.makeMeasureSpec(0, layout.UNSPECIFIED),
      );
      to = layout.toDeviceIndependentPixels(body.getMeasuredHeight());
    }
    const duration = 200 * Math.max(0, Math.min(4, config.durationScale ?? 1));
    if (from === to || !Number.isFinite(duration) || duration === 0) {
      settle();
      return;
    }

    let start: number | undefined;
    const draw = (now: number) => {
      frame = undefined;
      start ??= now;
      const progress = Math.min(1, (now - start) / duration);
      clip.height = from + (to - from) * (1 - (1 - progress) ** 3);
      if (progress === 1) settle();
      else frame = requestAnimationFrame(draw);
    };
    // A request made outside the frame loop uses a macrotask. Start timing
    // at the first display frame so all samples use the same native clock.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(draw);
    });
  });

  inject(DestroyRef).onDestroy(() => {
    cancel();
    if (typeof host.off === 'function') {
      host.off('loaded', load);
      host.off('unloaded', unload);
    }
  });
  return retained.asReadonly();
}
