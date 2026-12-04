import { ChangeDetectionStrategy, Component, inject, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyToastOutlet, DsyToastService } from '@ngx-daisy/cdk/toast';

@Component({
  selector: 'demo-draft-toast',
  imports: [DsyButton, DsyToastOutlet],
  providers: [DsyToastService],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <button dsyButton type="button" (click)="saveDraft()">Save draft</button>
    <dsy-toast-outlet horizontal="start" vertical="top" toastClass="static mt-3 max-w-full" />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DraftToast {
  private readonly toast = inject(DsyToastService);

  protected saveDraft(): void {
    this.toast.clear();
    this.toast.show('Draft saved', { color: 'success' });
  }
}
