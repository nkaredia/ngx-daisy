import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyCard, DsyCardBody, DsyCardTitle } from '@ngx-daisy/cdk/card';

@Component({
  selector: 'demo-card-trip-summary',
  imports: [DsyCard, DsyCardBody, DsyCardTitle],
  template: `
    <article dsyCard border="solid" class="bg-base-100">
      <div dsyCardBody>
        <p class="text-sm">Booking confirmed</p>
        <h4 dsyCardTitle>Alpine escape</h4>
        <p>Three nights in Innsbruck, with breakfast and a guided trail walk.</p>
      </div>
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class TripSummary {}
