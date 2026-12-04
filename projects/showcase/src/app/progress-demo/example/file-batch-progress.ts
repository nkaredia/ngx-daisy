import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyProgress } from '@ngx-daisy/cdk/progress';

@Component({
  selector: 'demo-file-batch-progress',
  imports: [DsyProgress],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <p class="mb-2 text-sm font-semibold">3 of 8 files uploaded</p>
    <progress dsyProgress label="File upload" [value]="3" [max]="8" class="w-full"></progress>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class FileBatchProgress {}
