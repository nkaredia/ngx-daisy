import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { LucidePlus } from '@lucide/angular';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyFab, DsyFabAction, DsyFabTrigger } from '@ngx-daisy/cdk/fab';

@Component({
  selector: 'demo-create-actions-example',
  imports: [DsyButton, DsyFab, DsyFabAction, DsyFabTrigger, LucidePlus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <dsy-fab position="inline" aria-label="Create content">
      <button
        dsyButton
        dsyFabTrigger
        type="button"
        color="primary"
        shape="circle"
        aria-label="Create content"
      >
        <svg lucidePlus size="1em" aria-hidden="true"></svg>
      </button>
      <button dsyButton dsyFabAction type="button" (triggered)="item.set('Document created')">
        New document
      </button>
      <button dsyButton dsyFabAction type="button" (triggered)="item.set('Folder created')">
        New folder
      </button>
    </dsy-fab>
    <p role="status" class="mt-3 text-sm">{{ item() }}</p>
  `,
})
export class CreateActionsExample {
  readonly item = signal('Choose what to create.');
}
