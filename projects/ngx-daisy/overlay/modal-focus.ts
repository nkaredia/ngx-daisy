import { DOCUMENT, ElementRef, inject } from '@angular/core';
import { ConfigurableFocusTrap, ConfigurableFocusTrapFactory } from '@angular/cdk/a11y';
import { Platform } from '@angular/cdk/platform';
import { DsyModalLayer } from './modal-layer';

export interface DsyModalFocus {
  activate(
    panel: HTMLElement,
    options?: {
      scope?: HTMLElement;
      backdrop?: HTMLElement | null;
      initialFocus?: () => void;
      restoreFocusTo?: HTMLElement;
    },
  ): void;
  deactivate(restoreFocus?: boolean): void;
  isTop(): boolean;
  level(): number;
  consumeEscape(event: KeyboardEvent): boolean;
}
/** Shared modal lifecycle for drawers and dialogs; call deactivate during destruction. */
export function injectDsyModalFocus(): DsyModalFocus {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const document = inject(DOCUMENT);
  const platform = inject(Platform);
  const factory = inject(ConfigurableFocusTrapFactory);
  const layers = inject(DsyModalLayer);
  let trap: ConfigurableFocusTrap | undefined;
  let panel: HTMLElement | undefined;
  let stopFocusRecovery: (() => void) | undefined;
  let previousFocus: HTMLElement | null = null;
  let scope = host;
  const activeElement = () => {
    let active = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return active;
  };
  return {
    activate(element, options) {
      if (!platform.isBrowser || trap) return;
      const active = activeElement();
      previousFocus = options?.restoreFocusTo ?? (active instanceof HTMLElement ? active : null);
      panel = element;
      scope = options?.scope ?? host;
      layers.acquire(scope, options?.backdrop);
      trap = factory.create(element);
      // Removing a focused row can leave focus on body, outside the trap and its Escape handler.
      // Preserve any replacement focus chosen by the consumer or a nested overlay.
      let focused: Element | null = null;
      const rememberFocus = (event: FocusEvent) => {
        if (event.target instanceof Element) focused = event.target;
      };
      element.addEventListener('focusin', rememberFocus, true);
      const observer = new MutationObserver(() => {
        if (!focused || element.contains(focused)) return;
        focused = null;
        if (element.isConnected && layers.isTop(scope) && activeElement() === document.body) {
          element.focus({ preventScroll: true });
        }
      });
      observer.observe(element, { childList: true, subtree: true });
      stopFocusRecovery = () => {
        observer.disconnect();
        element.removeEventListener('focusin', rememberFocus, true);
      };
      options?.initialFocus?.();
      if (
        (!options?.initialFocus || !element.contains(activeElement())) &&
        !trap.focusInitialElement({ preventScroll: true })
      )
        element.focus({ preventScroll: true });
    },
    deactivate(restoreFocus = true) {
      if (!trap) return;
      const active = activeElement();
      const focusWasInside = active === document.body || !!panel?.contains(active);
      stopFocusRecovery?.();
      stopFocusRecovery = undefined;
      trap.destroy();
      trap = undefined;
      panel = undefined;
      layers.release(scope);
      scope = host;
      if (
        restoreFocus &&
        focusWasInside &&
        previousFocus?.isConnected &&
        !previousFocus.closest('[inert]')
      ) {
        previousFocus.focus({ preventScroll: true });
      }
      previousFocus = null;
    },
    isTop: () => layers.isTop(scope),
    level: () => layers.level(scope),
    consumeEscape(event) {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        event.isComposing ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        !layers.isTop(scope)
      )
        return false;
      event.preventDefault();
      event.stopPropagation();
      return true;
    },
  };
}
