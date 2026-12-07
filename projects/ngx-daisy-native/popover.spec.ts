import { Component, ErrorHandler, type Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RootLayout, type AbsoluteLayout, type View } from '@nativescript/core';
import { lastValueFrom } from 'rxjs';
import { DSY_DARK_THEME, DSY_LIGHT_THEME } from '@ngx-daisy/native/theme';
import { DSY_PLATFORM_POPOVER, DsyPopoverService } from './popover/popover.service';
import { positionPopover } from './popover/position';
import { DSY_POPOVER_DATA, DsyNativePopoverSurface } from './popover/popover.surface';
import type { PlatformPopover, PlatformPopoverOptions } from './popover/platform-popover';
const runtime = vi.hoisted(() => ({
  root: undefined as unknown,
  generated: undefined as unknown,
  injector: undefined as Injector | undefined,
  on: vi.fn(),
  off: vi.fn(),
}));
vi.mock('@nativescript/core', () => ({
  GridLayout: class GridLayout {},
  RootLayout: class RootLayout {},
  CSSType: () => () => {},
  AbsoluteLayout: class AbsoluteLayout {},
  isIOS: false,
  isAndroid: false,
  getRootLayout: () => runtime.root,
  Application: { on: runtime.on, off: runtime.off, android: { on: runtime.on, off: runtime.off } },
}));
vi.mock('@nativescript/angular', () => ({
  registerElement: vi.fn(),
  generateNativeScriptView: (_component: unknown, { injector }: { injector: Injector }) => {
    runtime.injector = injector;
    return runtime.generated;
  },
}));
function setup(presenter?: (options: PlatformPopoverOptions) => PlatformPopover) {
  const listeners = new Map<string, () => void>();
  const background = { accessibilityHidden: false };
  const root = {
    eachChild: (callback: (view: unknown) => void) => callback(background),
    open: vi.fn(async () => {
      layer.parent = root;
    }),
    close: vi.fn(async () => {
      layer.parent = undefined;
    }),
    removeChild: vi.fn(),
  };
  const layer = {
    focus: vi.fn(),
    parent: undefined as unknown,
    isUserInteractionEnabled: true,
    accessibilityHidden: false,
  };
  const destroy = vi.fn();
  runtime.root = root;
  runtime.generated = {
    firstNativeLikeView: layer,
    ref: {
      instance: { reposition: vi.fn(), panel: () => undefined },
      changeDetectorRef: { detectChanges: vi.fn() },
      destroy,
    },
  };
  const anchor = {
    isLoaded: true,
    on: vi.fn((name: string, callback: () => void) => listeners.set(name, callback)),
    off: vi.fn(),
    focus: vi.fn(),
  };
  TestBed.configureTestingModule({
    providers: [
      { provide: ErrorHandler, useValue: { handleError: vi.fn() } },
      { provide: DSY_PLATFORM_POPOVER, useValue: presenter },
    ],
  });
  return {
    root,
    background,
    layer,
    anchor: anchor as unknown as View,
    focus: anchor.focus,
    listeners,
    destroy,
    service: TestBed.inject(DsyPopoverService),
  };
}
function attachModalRoot(fixture: ReturnType<typeof setup>) {
  const visible = { accessibilityHidden: false };
  const hidden = { accessibilityHidden: true };
  const root = Object.assign(new RootLayout(), {
    isLoaded: true,
    on: vi.fn(),
    off: vi.fn(),
    eachChild: vi.fn((visit: (view: unknown) => void) => {
      visit(visible);
      visit(hidden);
    }),
    open: vi.fn(async () => {
      fixture.layer.parent = root;
    }),
    close: vi.fn(async () => {
      fixture.layer.parent = undefined;
    }),
  });
  Object.assign(fixture.anchor, { parent: root });
  return { root, visible, hidden };
}

it('flips above an anchor near the bottom and clamps a wide panel to the viewport', () => {
  const result = positionPopover(
    { x: 260, y: 580, width: 80, height: 44 },
    { width: 360, height: 640 },
    { width: 500, contentHeight: 220 },
  );
  expect(result.side).toBe('top');
  expect(result.width).toBe(336);
  expect(result.left).toBe(12);
  expect(result.top).toBe(354);
});
it('bounds a long menu to available space while keeping an end-aligned panel attached', () => {
  const result = positionPopover(
    { x: 150, y: 80, width: 120, height: 44 },
    { width: 320, height: 400 },
    { width: 220, contentHeight: 900, align: 'end' },
  );
  expect(result).toMatchObject({ side: 'bottom', left: 50, top: 130, width: 220, maxHeight: 258 });
});
it('restores background accessibility and anchor focus, destroying the content once', async () => {
  const fixture = setup();
  const ref = fixture.service.open(fixture.anchor, class Content {});
  await ref.opened;
  expect(fixture.background.accessibilityHidden).toBe(true);
  ref.close();
  ref.close();
  expect(await lastValueFrom(ref.closed)).toBe('dismiss');
  expect(fixture.destroy).toHaveBeenCalledTimes(1);
  expect(fixture.root.close).toHaveBeenCalledTimes(1);
  expect(fixture.background.accessibilityHidden).toBe(false);
  expect(fixture.focus).toHaveBeenCalledTimes(1);
  expect(fixture.anchor.off).toHaveBeenCalledWith('unloaded', expect.any(Function));
});
it('mounts in the closest loaded RootLayout and restores only that modal background and anchor', async () => {
  const fixture = setup();
  const dialog = attachModalRoot(fixture);
  const unloaded = Object.assign(new RootLayout(), {
    isLoaded: false,
    parent: dialog.root,
    on: vi.fn(),
    off: vi.fn(),
  });
  Object.assign(fixture.anchor, { parent: unloaded });
  const modalTheme = () => DSY_DARK_THEME;
  const ref = fixture.service.open(fixture.anchor, class Content {}, { theme: modalTheme });
  await ref.opened;
  expect(fixture.root.open).not.toHaveBeenCalled();
  expect(fixture.background.accessibilityHidden).toBe(false);
  expect(dialog.root.open).toHaveBeenCalledOnce();
  expect(dialog.visible.accessibilityHidden).toBe(true);
  expect(dialog.hidden.accessibilityHidden).toBe(true);
  expect(runtime.injector?.get(DSY_POPOVER_DATA).config.theme).toBe(modalTheme);

  ref.close();
  expect(await lastValueFrom(ref.closed)).toBe('dismiss');
  expect(dialog.root.close).toHaveBeenCalledOnce();
  expect(dialog.visible.accessibilityHidden).toBe(false);
  expect(dialog.hidden.accessibilityHidden).toBe(true);
  expect(fixture.root.close).not.toHaveBeenCalled();
  expect(fixture.focus).toHaveBeenCalledOnce();
  expect(fixture.destroy).toHaveBeenCalledOnce();
});

it('keeps a nested nonmodal layer and its theme with the dialog without taking editor focus', async () => {
  const fixture = setup();
  const dialog = attachModalRoot(fixture);
  const ref = fixture.service.open(fixture.anchor, class Content {}, {
    interaction: 'nonmodal',
    theme: DSY_LIGHT_THEME,
  });
  await ref.opened;
  expect(dialog.root.open).toHaveBeenCalledOnce();
  expect(fixture.root.open).not.toHaveBeenCalled();
  expect(dialog.visible.accessibilityHidden).toBe(false);
  expect(dialog.hidden.accessibilityHidden).toBe(true);
  expect(fixture.background.accessibilityHidden).toBe(false);
  expect(runtime.injector?.get(DSY_POPOVER_DATA).config.theme).toBe(DSY_LIGHT_THEME);
  expect(fixture.layer.focus).not.toHaveBeenCalled();

  fixture.listeners.get('unloaded')!();
  expect(await lastValueFrom(ref.closed)).toBe('owner');
  expect(dialog.root.close).toHaveBeenCalledOnce();
  expect(fixture.focus).not.toHaveBeenCalled();
  expect(fixture.destroy).toHaveBeenCalledOnce();
});

it('cancels before presentation without mounting or leaking a native layer', async () => {
  const fixture = setup();
  const ref = fixture.service.open(fixture.anchor, class Content {});
  ref.close('owner');
  await ref.opened;
  expect(await lastValueFrom(ref.closed)).toBe('owner');
  expect(fixture.root.open).not.toHaveBeenCalled();
  expect(fixture.focus).not.toHaveBeenCalled();
});
it('closes on anchor unload without restoring focus to an obsolete page', async () => {
  const fixture = setup();
  const ref = fixture.service.open(fixture.anchor, class Content {});
  await ref.opened;
  fixture.listeners.get('unloaded')!();
  expect(await lastValueFrom(ref.closed)).toBe('owner');
  expect(fixture.focus).not.toHaveBeenCalled();
});
it('waits for an opening layer before removing it when cancellation arrives during presentation', async () => {
  const fixture = setup();
  let finishOpening!: () => void;
  fixture.root.open.mockImplementation(
    () =>
      new Promise<void>((resolve) => {
        fixture.layer.parent = fixture.root;
        finishOpening = resolve;
      }),
  );
  const ref = fixture.service.open(fixture.anchor, class Content {});
  await Promise.resolve();
  ref.close('owner');
  expect(fixture.root.close).not.toHaveBeenCalled();
  finishOpening();
  await ref.opened;
  expect(await lastValueFrom(ref.closed)).toBe('owner');
  expect(fixture.root.close).toHaveBeenCalledTimes(1);
  expect(fixture.destroy).toHaveBeenCalledTimes(1);
});

it('hosts a native popover without a RootLayout and restores focus after native removal', async () => {
  let removed!: () => void;
  const show = vi.fn(async () => {});
  const close = vi.fn(() => new Promise<void>((resolve) => (removed = resolve)));
  const reposition = vi.fn();
  const presenter = vi.fn((_options: PlatformPopoverOptions) => ({ show, close, reposition }));
  const fixture = setup(presenter);
  runtime.root = undefined;
  const page = { accessibilityHidden: false, on: vi.fn(), off: vi.fn() };
  Object.assign(fixture.anchor, { page });

  const ref = fixture.service.open(fixture.anchor, class Content {}, { presentation: 'native' });
  await ref.opened;
  expect(show).toHaveBeenCalledTimes(1);
  expect(page.accessibilityHidden).toBe(true);
  expect(fixture.root.open).not.toHaveBeenCalled();
  const [options] = presenter.mock.calls[0];
  expect(options.view).toBe(fixture.layer);
  fixture.listeners.get('layoutChanged')!();
  fixture.listeners.get('layoutChanged')!();
  await Promise.resolve();
  expect(reposition).toHaveBeenCalledTimes(1);

  options.dismiss();
  ref.close();
  expect(close).toHaveBeenCalledTimes(1);
  expect(fixture.focus).not.toHaveBeenCalled();
  expect(fixture.destroy).not.toHaveBeenCalled();
  removed();
  expect(await lastValueFrom(ref.closed)).toBe('dismiss');
  expect(page.accessibilityHidden).toBe(false);
  expect(fixture.focus).toHaveBeenCalledTimes(1);
  expect(fixture.destroy).toHaveBeenCalledTimes(1);
});

@Component({ template: '' })
class PreviewContent {}
it('keeps the panel hidden before entrance and lets animation own opacity across layout updates', () => {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: DSY_POPOVER_DATA,
        useValue: { content: PreviewContent, config: {}, close: vi.fn() },
      },
    ],
  });
  const fixture = TestBed.createComponent(DsyNativePopoverSurface);
  fixture.detectChanges();
  const panel = fixture.componentInstance.panel()!.nativeElement as View & {
    getAttribute(name: string): string;
  };
  expect(panel.getAttribute('opacity')).toBe('0');
  const overlay = fixture.componentInstance.overlay()!.nativeElement;
  overlay.getActualSize = () => ({ width: 360, height: 720 });
  fixture.componentInstance.anchor = {
    getLocationRelativeTo: () => ({ x: 20, y: 100 }),
    getActualSize: () => ({ width: 200, height: 44 }),
  } as unknown as View;
  panel.opacity = 0.4;
  fixture.componentInstance.reposition();
  fixture.detectChanges();
  expect(panel.opacity).toBe(0.4);
  fixture.componentInstance.anchor.getActualSize = () => ({ width: 220, height: 44 });
  fixture.componentInstance.reposition();
  fixture.detectChanges();
  expect(panel.opacity).toBe(0.4);
});

it('leaves page accessibility and editor focus intact in a nonmodal layer', async () => {
  const presenter = vi.fn();
  const fixture = setup(presenter);
  const initialFocus = vi.fn();
  const ref = fixture.service.open(fixture.anchor, PreviewContent, {
    presentation: 'native',
    interaction: 'nonmodal',
    initialFocus,
  });
  await ref.opened;

  expect(presenter).not.toHaveBeenCalled();
  expect(fixture.root.open).toHaveBeenCalledOnce();
  expect(fixture.background.accessibilityHidden).toBe(false);
  expect(fixture.layer.focus).not.toHaveBeenCalled();
  expect(initialFocus).not.toHaveBeenCalled();

  ref.close();
  expect(await lastValueFrom(ref.closed)).toBe('dismiss');
  expect(fixture.focus).not.toHaveBeenCalled();
  expect(fixture.destroy).toHaveBeenCalledOnce();
});

it('passes taps outside a nonmodal suggestions panel back to the page', () => {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: DSY_POPOVER_DATA,
        useValue: { content: PreviewContent, config: { interaction: 'nonmodal' }, close: vi.fn() },
      },
    ],
  });
  const fixture = TestBed.createComponent(DsyNativePopoverSurface);
  fixture.detectChanges();
  const overlay = fixture.componentInstance.overlay()!.nativeElement as AbsoluteLayout;
  expect(overlay.isPassThroughParentEnabled).toBe(true);
  expect(fixture.nativeElement.querySelector('.dsy-native-popover-backdrop')).toBeNull();
});

it('positions suggestions above the keyboard even if it covers the focused editor', () => {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: DSY_POPOVER_DATA,
        useValue: { content: PreviewContent, config: { interaction: 'nonmodal' }, close: vi.fn() },
      },
    ],
  });
  const fixture = TestBed.createComponent(DsyNativePopoverSurface);
  fixture.detectChanges();
  const surface = fixture.componentInstance;
  const overlay = surface.overlay()!.nativeElement;
  overlay.getActualSize = () => ({ width: 402, height: 874 });
  Object.defineProperty(overlay, 'ios', {
    value: {
      keyboardLayoutGuide: {
        layoutFrame: { origin: { x: 0, y: 583 }, size: { width: 402, height: 291 } },
      },
    },
  });
  surface.anchor = {
    getLocationRelativeTo: () => ({ x: 53, y: 651 }),
    getActualSize: () => ({ width: 295, height: 48 }),
  } as unknown as View;
  surface.measureContent(180);
  fixture.detectChanges();

  expect(surface.anchorVisible()).toBe(true);
  expect(surface.position()).toMatchObject({ side: 'top', top: 391 });
  expect(surface.panel()!.nativeElement.visibility).toBe('visible');
});
