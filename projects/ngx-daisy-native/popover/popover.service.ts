import {
  DSY_MOTION_CONFIG,
  DsyMotionController,
  nativeMotionEnabled,
} from '@ngx-daisy/native/motion';
import {
  ComponentRef,
  ErrorHandler,
  Injectable,
  InjectionToken,
  Injector,
  inject,
} from '@angular/core';
import {
  Application,
  getRootLayout,
  isAndroid,
  isIOS,
  RootLayout,
  type View,
} from '@nativescript/core';
import { generateNativeScriptView } from '@nativescript/angular';
import { ReplaySubject } from 'rxjs';
import {
  DSY_POPOVER_DATA,
  DsyNativePlatformPopover,
  DsyNativePopoverSurface,
} from './popover.surface';
import { createAndroidPopover } from './platform-android';
import { createIOSPopover } from './platform-ios';
import { observeKeyboardFrame } from '@ngx-daisy/native/keyboard-viewport';
import type { PlatformPopover } from './platform-popover';
import type {
  DsyPopoverCloseReason,
  DsyPopoverConfig,
  DsyPopoverContent,
  DsyPopoverRef,
} from './popover.types';

export const DSY_PLATFORM_POPOVER = new InjectionToken('Dsy platform popover', {
  providedIn: 'root',
  factory: () => (isIOS ? createIOSPopover : isAndroid ? createAndroidPopover : undefined),
});

/** Detached modal surfaces own their own layered overlays. */
function anchorRootLayout(anchor: View): RootLayout | undefined {
  for (let parent = anchor.parent; parent; parent = parent.parent) {
    if (parent instanceof RootLayout && parent.isLoaded) return parent;
  }
  return getRootLayout() ?? undefined;
}

/** Hosts live Angular content in a platform popover or a RootLayout layer. */
@Injectable({ providedIn: 'root' })
export class DsyPopoverService {
  private readonly injector = inject(Injector);
  private readonly createPlatformPopover = inject(DSY_PLATFORM_POPOVER);
  private readonly errors = inject(ErrorHandler);
  private readonly motion = inject(DSY_MOTION_CONFIG);
  private active?: { ref: DsyPopoverRef; finished: Promise<void> };
  /** Call before app-level Android Back navigation. */
  closeActive(): boolean {
    if (!this.active) return false;
    this.active.ref.close();
    return true;
  }
  open(anchor: View, content: DsyPopoverContent, config: DsyPopoverConfig = {}): DsyPopoverRef {
    const modal = config.interaction !== 'nonmodal';
    const presenter =
      modal && config.presentation === 'native' && !config.backdropClass
        ? this.createPlatformPopover
        : undefined;
    if (!anchor.isLoaded) throw new Error('A popover requires a loaded anchor.');
    const root = presenter ? undefined : anchorRootLayout(anchor);
    if (!presenter && !root) throw new Error('A popover layer requires a NativeScript RootLayout.');
    const previous = this.active;
    previous?.ref.close('superseded');
    const closed = new ReplaySubject<DsyPopoverCloseReason>(1);
    let finishPromise!: () => void;
    const finished = new Promise<void>((resolve) => (finishPromise = resolve));
    let reason: DsyPopoverCloseReason | undefined;
    let complete = false;
    let mounted = false;
    let opening = false;
    let disposing = false;
    let surface: ComponentRef<unknown> | undefined;
    let layer: View | undefined;
    let native: PlatformPopover | undefined;
    let panelMotion: DsyMotionController | undefined;
    let layoutQueued = false;
    const cleanups: (() => void)[] = [];
    const background: { view: View; hidden: boolean }[] = [];
    const finish = () => {
      if (complete) return;
      complete = true;
      panelMotion?.cancel();
      for (const cleanup of cleanups.splice(0)) cleanup();
      for (const entry of background) entry.view.accessibilityHidden = entry.hidden;
      surface?.destroy();
      if (this.active?.ref === ref) this.active = undefined;
      if (
        modal &&
        config.restoreFocus !== false &&
        anchor.isLoaded &&
        reason !== 'owner' &&
        reason !== 'superseded' &&
        reason !== 'error'
      )
        anchor.focus();
      closed.next(reason ?? 'dismiss');
      closed.complete();
      finishPromise();
    };
    const dispose = () => {
      if (disposing || complete || opening) return;
      disposing = true;
      if (native) {
        void native
          .close(reason !== 'owner' && reason !== 'error' && nativeMotionEnabled(this.motion))
          .then(finish, (error) => {
            finish();
            this.errors.handleError(error);
          });
      } else if (root && mounted && layer?.parent === root) {
        const leaving =
          panelMotion && reason !== 'owner' && reason !== 'error'
            ? panelMotion.to({ opacity: 0, scale: { x: 0.96, y: 0.96 } }, 120)
            : Promise.resolve();
        void leaving
          .then(() => root.close(layer!))
          .then(finish, (error) => {
            this.errors.handleError(error);
            if (layer?.parent === root) root.removeChild(layer);
            finish();
          });
      } else finish();
    };
    const close = (next: DsyPopoverCloseReason = 'dismiss') => {
      if (reason || complete) return;
      reason = next;
      if (layer) {
        layer.isUserInteractionEnabled = false;
        layer.accessibilityHidden = true;
      }
      dispose();
    };
    const listen = (view: Pick<View, 'on' | 'off'>, event: string, callback: () => void) => {
      view.on(event, callback);
      cleanups.push(() => view.off(event, callback));
    };
    const hideBackground = (view: View) => {
      background.push({ view, hidden: view.accessibilityHidden });
      view.accessibilityHidden = true;
    };
    const updateLayout = () => {
      if (layoutQueued || reason || complete) return;
      layoutQueued = true;
      void Promise.resolve().then(() => {
        layoutQueued = false;
        if (!reason && !complete) native?.reposition();
      });
    };
    const opened = (async () => {
      await previous?.finished;
      if (complete) return;
      if (!anchor.isLoaded) {
        close('owner');
        return;
      }
      opening = true;
      try {
        const injector = Injector.create({
          parent: config.injector ?? this.injector,
          providers: [
            {
              provide: DSY_POPOVER_DATA,
              useValue: {
                content,
                config,
                close,
                updateLayout: presenter ? updateLayout : undefined,
              },
            },
          ],
        });
        const generated = generateNativeScriptView<
          DsyNativePlatformPopover | DsyNativePopoverSurface
        >(presenter ? DsyNativePlatformPopover : DsyNativePopoverSurface, { injector });
        surface = generated.ref as ComponentRef<unknown>;
        const layered = presenter ? undefined : (surface.instance as DsyNativePopoverSurface);
        if (layered) layered.anchor = anchor;
        layer = generated.firstNativeLikeView;
        if (!layer) throw new Error('The popover did not render a NativeScript view.');
        listen(anchor, 'unloaded', () => close('owner'));
        listen(anchor, 'layoutChanged', () => {
          if (presenter) updateLayout();
          else layered?.reposition();
        });
        for (let parent = anchor.parent; parent; parent = parent.parent)
          listen(parent, 'scroll', () => {
            if (modal) close('owner');
            else if (!reason) layered?.reposition();
          });
        if (anchor.page) listen(anchor.page, 'navigatingFrom', () => close('owner'));
        const suspend = () => close('owner');
        Application.on('suspend', suspend);
        cleanups.push(() => Application.off('suspend', suspend));
        if (presenter) {
          const platformSurface = surface.instance as DsyNativePlatformPopover;
          surface.changeDetectorRef.detectChanges();
          const owner = anchor.page;
          if (owner) hideBackground(owner);
          native = presenter({
            anchor,
            view: layer,
            config,
            animated: nativeMotionEnabled(this.motion),
            dismiss: () => close(),
            measureContentHeight: (width) => platformSurface.measureContentHeight(width),
          });
          await native.show();
          opening = false;
          if (reason) {
            dispose();
            return;
          }
          layer.focus();
          config.initialFocus?.()?.focus();
          return;
        }
        if (!root || !layered)
          throw new Error('A popover layer requires a NativeScript RootLayout.');
        if (modal) {
          root.eachChild((child) => {
            hideBackground(child as View);
            return true;
          });
        } else {
          cleanups.push(
            observeKeyboardFrame(anchor, (frame) => {
              layered.keyboardFrame = frame;
              if (!reason && !complete) layered.reposition();
            }),
          );
        }
        if (Application.android) {
          const back = (args: { cancel?: boolean }) => {
            args.cancel = true;
            close();
          };
          Application.android.on('activityBackPressed', back);
          cleanups.push(() => Application.android.off('activityBackPressed', back));
        }
        mounted = true;
        await root.open(layer, { animation: { enterFrom: { opacity: 1, duration: 0 } } });
        opening = false;
        if (reason) {
          dispose();
          return;
        }
        layered.reposition();
        surface.changeDetectorRef.detectChanges();
        if (modal && layer.ios)
          (layer.ios as { accessibilityViewIsModal: boolean }).accessibilityViewIsModal = true;
        const panel = layered.panel()?.nativeElement;
        if (panel) {
          panelMotion = new DsyMotionController(panel, this.motion);
          panel.opacity = 0;
          panel.scaleX = panel.scaleY = 0.96;
          await panelMotion.to({ opacity: 1, scale: { x: 1, y: 1 } }, 180);
          if (reason) return;
        }
        if (modal) {
          layer.focus();
          config.initialFocus?.()?.focus();
        }
      } catch (error) {
        opening = false;
        reason ??= 'error';
        dispose();
        this.errors.handleError(error);
      }
    })();
    const ref: DsyPopoverRef = { close, closed: closed.asObservable(), opened };
    this.active = { ref, finished };
    return ref;
  }
}
