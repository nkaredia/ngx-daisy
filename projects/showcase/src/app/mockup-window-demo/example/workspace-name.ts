import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyInput } from '@ngx-daisy/cdk/input';
import { DsyMockupWindow } from '@ngx-daisy/cdk/mockup-window';

@Component({
  selector: 'demo-workspace-name',
  imports: [DsyInput, DsyMockupWindow],
  host: { class: 'block w-full max-w-md' },
  template: `
    <dsy-mockup-window class="border border-base-300 bg-base-200">
      <section class="grid gap-3 bg-base-100 p-4" aria-label="Workspace settings">
        <h4 class="font-semibold">General settings</h4>
        <div class="grid gap-2">
          <label for="workspace-name-setting" class="text-sm">Workspace name</label>
          <input
            id="workspace-name-setting"
            dsyInput
            class="w-full min-w-0"
            type="text"
            value="Design studio"
          />
        </div>
      </section>
    </dsy-mockup-window>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class WorkspaceName {}
