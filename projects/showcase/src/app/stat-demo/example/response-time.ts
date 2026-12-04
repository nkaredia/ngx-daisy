import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyStat, DsyStatDesc, DsyStats, DsyStatTitle, DsyStatValue } from '@ngx-daisy/cdk/stat';

@Component({
  selector: 'demo-response-time',
  imports: [DsyStats, DsyStat, DsyStatTitle, DsyStatValue, DsyStatDesc],
  template: `
    <dl dsyStats class="max-w-full rounded-box border border-base-300 bg-base-100">
      <div dsyStat>
        <dt dsyStatTitle>First response</dt>
        <dd dsyStatValue>24 min</dd>
        <dd dsyStatDesc class="whitespace-normal">Median this week, 8 min faster than last week</dd>
      </div>
    </dl>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class ResponseTime {}
