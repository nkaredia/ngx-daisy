import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyList, DsyListGrow, DsyListRow, DsyListWrap } from '@ngx-daisy/cdk/list';

@Component({
  selector: 'demo-release-queue',
  imports: [DsyList, DsyListGrow, DsyListRow, DsyListWrap],
  host: { class: 'block min-w-0 w-full max-w-sm' },
  template: `
    <ul dsyList role="list" class="rounded-box border border-base-300 bg-base-100">
      <li dsyListRow>
        <strong dsyListGrow>Review copy</strong>
        <time datetime="10:30">10:30</time>
        <p dsyListWrap>Confirm the release notes.</p>
      </li>
      <li dsyListRow>
        <strong dsyListGrow>Check the build</strong>
        <time datetime="11:15">11:15</time>
        <p dsyListWrap>Sign off on the candidate build.</p>
      </li>
    </ul>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ReleaseQueue {}
