import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyKbd } from '@ngx-daisy/cdk/kbd';

@Component({
  selector: 'demo-editing-keys',
  imports: [DsyKbd],
  host: { class: 'block min-w-0 w-full max-w-xs' },
  template: `
    <dl class="grid gap-3 rounded-box border border-base-300 bg-base-100 p-4 text-sm">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <dt>Confirm selection</dt>
        <dd><kbd dsyKbd>Enter</kbd></dd>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-2">
        <dt>Cancel editing</dt>
        <dd><kbd dsyKbd>Escape</kbd></dd>
      </div>
    </dl>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class EditingKeys {}
