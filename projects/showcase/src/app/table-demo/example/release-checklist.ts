import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyTable } from '@ngx-daisy/cdk/table';

@Component({
  selector: 'demo-release-review-table',
  imports: [DsyTable],
  host: { class: 'block w-full' },
  template: `
    <table dsyTable zebra>
      <caption class="mb-2 text-start font-semibold">
        Release review
      </caption>
      <thead>
        <tr>
          <th scope="col">Item</th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Release notes</th>
          <td>Ready</td>
        </tr>
        <tr>
          <th scope="row">Payment tests</th>
          <td>In review</td>
        </tr>
      </tbody>
    </table>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ReleaseReviewTable {}
