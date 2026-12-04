import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import {
  DsyModal,
  DsyModalActions,
  DsyModalClose,
  DsyModalContent,
  DsyModalTitle,
} from '@ngx-daisy/cdk/modal';

@Component({
  selector: 'demo-archive-draft-example',
  imports: [DsyButton, DsyModal, DsyModalActions, DsyModalClose, DsyModalContent, DsyModalTitle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <button dsyButton type="button" (click)="archived() ? archived.set(false) : dialog.open()">
      {{ archived() ? 'Restore draft' : 'Archive draft' }}
    </button>
    <p role="status" class="mt-3 text-sm">
      {{ archived() ? 'Draft archived.' : 'Draft is active.' }}
    </p>

    <dsy-modal
      #dialog
      aria-labelledby="archive-draft-title"
      aria-describedby="archive-draft-description"
      (closed)="archived.set($event === 'archived')"
    >
      <h3 dsyModalTitle id="archive-draft-title">Archive this draft?</h3>
      <p dsyModalContent id="archive-draft-description">
        You can restore it from the archive at any time.
      </p>
      <div dsyModalActions>
        <button dsyButton type="button" dsyModalClose>Cancel</button>
        <button dsyButton type="button" color="primary" dsyModalClose="archived">Archive</button>
      </div>
    </dsy-modal>
  `,
})
export class ArchiveDraftExample {
  readonly archived = signal(false);
}
