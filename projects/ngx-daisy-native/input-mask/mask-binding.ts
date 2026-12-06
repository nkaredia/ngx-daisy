import { InjectionToken } from '@angular/core';
import { isAndroid, isIOS, type TextField } from '@nativescript/core';
import type { DsyInputMaskFormatter } from '@ngx-daisy/core/input-mask';
import { bindAndroidMaskEditor } from './android-text-field-adapter';
import { bindIOSMaskEditor } from './ios-text-field-adapter';

export interface NativeMaskBinding {
  write(display: string): void;
  endEditing(): void;
  dispose(): void;
}

type NativeMaskBinder = (
  editor: TextField,
  mask: () => DsyInputMaskFormatter,
  editable: () => boolean,
  onEdit: (display: string) => void,
) => NativeMaskBinding | undefined;

export const DSY_NATIVE_MASK_BINDER = new InjectionToken<NativeMaskBinder>(
  'Native masking binding',
  {
    providedIn: 'root',
    factory: () =>
      isIOS ? bindIOSMaskEditor : isAndroid ? bindAndroidMaskEditor : () => undefined,
  },
);
