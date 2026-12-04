import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { LucideCircle } from '@lucide/angular';
import { DsyTimeline, DsyTimelineEnd, DsyTimelineMiddle } from '@ngx-daisy/cdk/timeline';

@Component({
  selector: 'demo-delivery-history',
  imports: [DsyTimeline, DsyTimelineEnd, DsyTimelineMiddle, LucideCircle],
  template: `
    <ol dsyTimeline orientation="vertical" compact role="list" aria-label="Delivery history">
      <li>
        <div dsyTimelineMiddle aria-hidden="true">
          <svg lucideCircle size="1em" class="inline-block" aria-hidden="true"></svg>
        </div>
        <div dsyTimelineEnd class="py-2">
          <time class="block text-sm" datetime="2026-10-19">October 19</time>
          <strong>Label created</strong>
        </div>
        <hr aria-hidden="true" />
      </li>
      <li>
        <hr aria-hidden="true" />
        <div dsyTimelineMiddle aria-hidden="true">
          <svg lucideCircle size="1em" class="inline-block" aria-hidden="true"></svg>
        </div>
        <div dsyTimelineEnd class="py-2">
          <time class="block text-sm" datetime="2026-10-20">October 20</time>
          <strong>In transit</strong>
        </div>
      </li>
    </ol>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DeliveryHistory {}
