import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  InjectionToken,
  viewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';
import { DsyOverlayTheme } from '@ngx-daisy/cdk/overlay';
import { DsyModal, type DsyModalPlacement } from './modal.component';

export interface DsyDialogOptions {
  origin?: HTMLElement;
  viewContainerRef?: ViewContainerRef;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  role?: 'dialog' | 'alertdialog';
  placement?: DsyModalPlacement;
  disableClose?: boolean;
  width?: string;
  panelClass?: string;
  backdropClass?: string;
}

export const DSY_DIALOG_OPTIONS = new InjectionToken<DsyDialogOptions>('DsyDialogOptions');

@Component({
  selector: 'dsy-dialog-host',
  imports: [DsyModal],
  hostDirectives: [{ directive: DsyOverlayTheme, inputs: ['dsyOverlayTheme'] }],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: `
    :where(dsy-dialog-host) {
      display: contents;
    }
  `,
  template: `
    <dsy-modal
      [aria-label]="options.ariaLabel ?? 'Dialog'"
      [aria-labelledby]="options.ariaLabelledBy"
      [aria-describedby]="options.ariaDescribedBy"
      [role]="options.role ?? 'dialog'"
      [placement]="options.placement ?? 'middle'"
      [disableClose]="options.disableClose ?? false"
      [width]="options.width"
      [panelClass]="options.panelClass ?? ''"
      [backdropClass]="options.backdropClass ?? ''"
    >
      <ng-container #content />
    </dsy-modal>
  `,
})
export class DsyDialogHost {
  protected readonly options = inject(DSY_DIALOG_OPTIONS);
  readonly modal = viewChild.required(DsyModal);
  readonly modalElement = viewChild.required(DsyModal, { read: ElementRef<HTMLElement> });
  readonly content = viewChild.required('content', { read: ViewContainerRef });
}
