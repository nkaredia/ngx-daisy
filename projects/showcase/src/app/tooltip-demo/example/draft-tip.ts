import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyTooltip } from '@ngx-daisy/cdk/tooltip';

@Component({
  selector: 'demo-draft-tip',
  imports: [DsyButton, DsyTooltip],
  template: `
    <button
      dsyButton
      type="button"
      dsyTooltip="Keeps the document unpublished"
      (click)="saved.set(true)"
    >
      Save draft
    </button>
    <p role="status" class="mt-2 text-sm">{{ saved() ? 'Draft saved' : '' }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DraftTip {
  protected readonly saved = signal(false);
}
