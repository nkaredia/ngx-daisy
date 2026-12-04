import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyAccordion } from '@ngx-daisy/cdk/accordion';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyCollapse } from '@ngx-daisy/cdk/collapse';

@Component({
  selector: 'demo-accordion-release-checklist',
  imports: [DsyAccordion, DsyButton, DsyCollapse],
  host: { class: 'block w-full' },
  template: `
    <dsy-accordion multi #checklist>
      <dsy-collapse title="Release notes" indicator="plus">
        <p>Summarize the changes and link to any migration instructions.</p>
      </dsy-collapse>
      <dsy-collapse title="Rollback plan" indicator="plus">
        <p>Keep the previous release ready and confirm who can restore it.</p>
      </dsy-collapse>
    </dsy-accordion>
    <div class="mt-4 flex flex-wrap gap-2">
      <button dsyButton type="button" variant="outline" size="sm" (click)="checklist.openAll()">
        Open all panels
      </button>
      <button dsyButton type="button" variant="outline" size="sm" (click)="checklist.closeAll()">
        Close all panels
      </button>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ReleaseChecklist {}
