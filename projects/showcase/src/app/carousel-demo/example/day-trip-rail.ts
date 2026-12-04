import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { DsyCarousel, DsyCarouselItem } from '@ngx-daisy/cdk/carousel';

@Component({
  selector: 'demo-day-trip-rail',
  imports: [DsyCarousel, DsyCarouselItem],
  host: { class: 'block min-w-0 w-full max-w-80' },
  template: `
    <dsy-carousel label="Day trips" snap="center" viewportClass="gap-4" [controls]="false">
      <div dsyCarouselItem label="Ridge lookout" class="w-48">
        <div class="w-full rounded-box border border-base-300 bg-base-100 p-4">
          <strong>Ridge lookout</strong>
          <p class="text-sm">3 km walk, 45 minutes</p>
        </div>
      </div>
      <div dsyCarouselItem label="Coastal path" class="w-48">
        <div class="w-full rounded-box border border-base-300 bg-base-100 p-4">
          <strong>Coastal path</strong>
          <p class="text-sm">6 km walk, 2 hours</p>
        </div>
      </div>
      <div dsyCarouselItem label="Dunes trail" class="w-48">
        <div class="w-full rounded-box border border-base-300 bg-base-100 p-4">
          <strong>Dunes trail</strong>
          <p class="text-sm">4 km walk, 1 hour</p>
        </div>
      </div>
    </dsy-carousel>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class DayTripRail {}
