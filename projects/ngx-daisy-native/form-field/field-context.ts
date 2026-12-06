import { InjectionToken, type Signal } from '@angular/core';
/** Presentation and focus context. Angular Signal Forms remains the state owner. */
export interface DsyNativeFieldContext {
  readonly label: Signal<string>;
  readonly description: Signal<string>;
  readonly showError?: Signal<boolean>;
  focus?(): void;
}
export const DSY_NATIVE_FIELD = new InjectionToken<DsyNativeFieldContext>('DsyNativeField');
