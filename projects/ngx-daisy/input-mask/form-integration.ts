import { InjectionToken, type Signal } from '@angular/core';
import type { DsyInputMaskFormatter } from '@ngx-daisy/core/input-mask';

interface DsyInputMaskControl {
  readonly resolvedMask: Signal<DsyInputMaskFormatter | null>;
  registerValueAccessor(commit: (display: string) => void): void;
}

export const DSY_INPUT_MASK_CONTROL = new InjectionToken<DsyInputMaskControl>(
  'DSY_INPUT_MASK_CONTROL',
);
