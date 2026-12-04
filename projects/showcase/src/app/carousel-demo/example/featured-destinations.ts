import { ChangeDetectionStrategy, Component, signal, ViewEncapsulation } from '@angular/core';
import { DsyCarousel, DsyCarouselItem } from '@ngx-daisy/cdk/carousel';
import { DsyToggle } from '@ngx-daisy/cdk/toggle';

@Component({
  selector: 'demo-featured-destinations',
  imports: [DsyCarousel, DsyCarouselItem, DsyToggle],
  host: { class: 'block min-w-0 w-full' },
  template: `
    <dsy-carousel label="Featured destinations" slideSize="full" [loop]="loop()">
      @for (destination of destinations; track destination.image) {
        <div dsyCarouselItem [label]="destination.name">
          <figure class="overflow-hidden rounded-box border border-base-300 bg-base-100">
            <img
              [src]="destination.image"
              alt=""
              width="960"
              height="540"
              class="block aspect-video w-full object-cover"
            />
            <figcaption class="p-3">
              <strong>{{ destination.name }}</strong>
              <p class="text-sm">{{ destination.detail }}</p>
            </figcaption>
          </figure>
        </div>
      }
    </dsy-carousel>
    <label class="mt-4 flex items-center gap-2 text-sm">
      <input
        #loopToggle
        dsyToggle
        size="sm"
        type="checkbox"
        [checked]="loop()"
        (change)="loop.set(loopToggle.checked)"
      />
      Loop navigation
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
})
export class FeaturedDestinations {
  protected readonly loop = signal(false);
  protected readonly destinations = [
    {
      name: 'Alpine mornings',
      detail: 'Take the first cable car to a high trail above the clouds.',
      image: '/display/mountain.svg',
    },
    {
      name: 'Coastal afternoons',
      detail: 'Follow the cliff path to a sheltered cove.',
      image: '/display/coast.svg',
    },
    {
      name: 'Desert evenings',
      detail: 'Walk the dunes as the sun drops below the ridge.',
      image: '/display/desert.svg',
    },
  ];
}
