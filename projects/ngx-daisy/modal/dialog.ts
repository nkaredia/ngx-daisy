import { Platform } from '@angular/cdk/platform';
import {
  ApplicationRef,
  DOCUMENT,
  DestroyRef,
  EnvironmentInjector,
  Injectable,
  Injector,
  createComponent,
  inject,
  type ComponentRef,
  type Type,
} from '@angular/core';
import { ReplaySubject } from 'rxjs';
import { DSY_DIALOG_OPTIONS, DsyDialogHost, type DsyDialogOptions } from './dialog-host';
import { DSY_DIALOG_REF, type DsyDialogRef } from './dialog-ref';
import type { DsyModal } from './modal.component';

export type DsyDialogConfig<Data> = DsyDialogOptions &
  (undefined extends Data ? { data?: Data } : { data: Data });

@Injectable({ providedIn: 'root' })
export class DsyDialog {
  private readonly appRef = inject(ApplicationRef);
  private readonly document = inject(DOCUMENT);
  private readonly platform = inject(Platform);

  open<Data, Result>(
    component: Type<{ readonly dialog: DsyDialogRef<Data, Result> }>,
    config: DsyDialogConfig<NoInfer<Data>>,
  ): DsyDialogRef<Data, Result> {
    const closed = new ReplaySubject<Result | undefined>(1);
    const afterClosed = closed.asObservable();
    let modal: DsyModal | undefined;
    let closing = false;
    let result: Result | undefined;
    const ref: DsyDialogRef<Data, Result> = {
      data: config.data as Data,
      close: (value) => {
        if (closing || !modal?.opened()) return;
        closing = true;
        result = value;
        modal.close();
      },
      afterClosed: () => afterClosed,
    };
    if (!this.platform.isBrowser) {
      closing = true;
      closed.next(undefined);
      closed.complete();
      return ref;
    }

    const owner = config.viewContainerRef;
    const parent = owner?.injector ?? this.appRef.injector;
    const environmentInjector = parent.get(EnvironmentInjector, this.appRef.injector);
    const element = this.document.createElement('dsy-dialog-host');
    const themeSource = this.themeSource(config);
    const injector = Injector.create({
      parent,
      providers: [
        { provide: DSY_DIALOG_REF, useValue: ref },
        { provide: DSY_DIALOG_OPTIONS, useValue: config },
      ],
    });
    let host: ComponentRef<DsyDialogHost> | undefined;
    let unregisterOwner: (() => void) | undefined;
    let disposed = false;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      closing = true;
      unregisterOwner?.();
      unregisterOwner = undefined;
      modal = undefined;
      try {
        if (host && !host.hostView.destroyed) host.destroy();
      } finally {
        host = undefined;
        element.remove();
        injector.destroy();
        closed.next(result);
        closed.complete();
      }
    };

    try {
      this.document.body.append(element);
      host = createComponent(DsyDialogHost, {
        hostElement: element,
        environmentInjector,
        elementInjector: injector,
      });
      host.onDestroy(() => queueMicrotask(dispose));
      host.setInput('dsyOverlayTheme', themeSource);
      host.changeDetectorRef.detectChanges();
      modal = host.instance.modal();
      const modalElement = host.instance.modalElement().nativeElement;
      modal.closed.subscribe(() => {
        closing = true;
        // Destruction must run outside DsyModal's after-render callback.
        queueMicrotask(() => {
          if (!disposed) this.afterExit(modalElement, dispose);
        });
      });
      unregisterOwner = owner?.injector.get(DestroyRef).onDestroy(dispose);
      modal.open({ restoreFocusTo: config.origin });
      this.appRef.attachView(host.hostView);
      host.instance.content().createComponent(component, { environmentInjector });
    } catch (error) {
      dispose();
      throw error;
    }
    return ref;
  }

  private themeSource(config: DsyDialogOptions): HTMLElement {
    const body = this.document.body;
    let active = this.document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    const anchor: unknown = config.viewContainerRef?.element.nativeElement;
    return (
      config.origin ??
      (active instanceof HTMLElement && active !== body
        ? active
        : anchor instanceof HTMLElement
          ? anchor
          : body)
    );
  }

  private afterExit(element: HTMLElement, done: () => void): void {
    const transitions = element.getAnimations?.({ subtree: true }).filter((animation) => {
      if (!('transitionProperty' in animation)) return false;
      const target = (animation.effect as KeyframeEffect | null)?.target;
      return (
        target === element ||
        (target?.parentElement === element &&
          target.matches('.dsy-modal-panel, .dsy-modal-backdrop'))
      );
    });
    if (transitions?.length) {
      void Promise.allSettled(transitions.map((animation) => animation.finished)).then(done);
    } else {
      done();
    }
  }
}
