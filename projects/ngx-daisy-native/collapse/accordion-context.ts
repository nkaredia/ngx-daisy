import { InjectionToken, type Signal } from '@angular/core';

export interface DsyNativeAccordionItem {
  readonly opened: Signal<boolean>;
  open(): void;
  close(): void;
}

export interface DsyNativeAccordionContext {
  register(item: DsyNativeAccordionItem): () => void;
  itemOpened(item: DsyNativeAccordionItem): void;
}

/** Internal coordination contract shared with the native Accordion entry point. */
export const DSY_NATIVE_ACCORDION = new InjectionToken<DsyNativeAccordionContext | null>(
  'Dsy native accordion',
);
