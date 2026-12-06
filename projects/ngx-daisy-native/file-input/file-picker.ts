import { InjectionToken } from '@angular/core';
import { isAndroid, isIOS } from '@nativescript/core';
import { openAndroidFilePicker } from './file-picker.android';
import { openIosFilePicker } from './file-picker.ios';
import type { FilePicker } from './file-picker.types';

export const DSY_FILE_PICKER = new InjectionToken<FilePicker>('DsyNativeFilePicker', {
  providedIn: 'root',
  factory: () => {
    if (isIOS) return openIosFilePicker;
    if (isAndroid) return openAndroidFilePicker;
    return () => {
      throw new Error('A native file picker is unavailable on this platform.');
    };
  },
});
