import { inject, InjectionToken } from '@angular/core';
import type { Observable } from 'rxjs';

export interface DsyDialogRef<Data, Result> {
  readonly data: Data;
  readonly close: (result?: Result) => void;
  readonly afterClosed: () => Observable<Result | undefined>;
}

export const DSY_DIALOG_REF = new InjectionToken<unknown>('DsyDialogRef');

/** Read the data and close the dialog from inside a component opened with DsyDialog. */
export function injectDsyDialogRef<Data, Result>(): DsyDialogRef<Data, Result> {
  return inject(DSY_DIALOG_REF) as DsyDialogRef<Data, Result>;
}
