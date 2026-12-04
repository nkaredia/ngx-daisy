import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyButton } from '@ngx-daisy/cdk/button';
import { DsyCheckbox } from '@ngx-daisy/cdk/checkbox';
import { DsyDrawer, DsyDrawerContainer, DsyDrawerContent } from '@ngx-daisy/cdk/drawer';

@Component({
  selector: 'demo-project-filters-drawer',
  imports: [DsyButton, DsyCheckbox, DsyDrawer, DsyDrawerContainer, DsyDrawerContent],
  host: { class: 'block w-full max-w-sm' },
  template: `
    <dsy-drawer-container class="rounded-box border border-base-300 bg-base-100">
      <dsy-drawer-content class="grid justify-items-start gap-3 p-4">
        <p class="text-sm">{{ archived() ? 'All projects' : 'Active projects' }}</p>
        <button
          dsyButton
          type="button"
          aria-controls="drawer-starter-filters"
          [attr.aria-expanded]="opened()"
          (click)="filters.open()"
        >
          Open filters
        </button>
      </dsy-drawer-content>

      <dsy-drawer
        #filters
        id="drawer-starter-filters"
        mode="over"
        position="end"
        width="min(18rem, 85vw)"
        aria-label="Project filters"
        [(opened)]="opened"
      >
        <div class="grid gap-4 p-4">
          <h4 class="font-semibold">Project filters</h4>
          <label class="flex items-center gap-2">
            <input
              #includeArchived
              dsyCheckbox
              type="checkbox"
              [checked]="archived()"
              (change)="archived.set(includeArchived.checked)"
            />
            Include archived projects
          </label>
          <button dsyButton type="button" (click)="filters.close()">Done</button>
        </div>
      </dsy-drawer>
    </dsy-drawer-container>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ProjectFiltersDrawer {
  protected readonly opened = signal(false);
  protected readonly archived = signal(false);
}
