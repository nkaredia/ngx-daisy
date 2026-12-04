import { DsyCarousel, DsyCarouselItem } from '@ngx-daisy/cdk/carousel';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { CarouselExample } from './example/carousel-example';
import { DayTripRail } from './example/day-trip-rail';
import { FeaturedDestinations } from './example/featured-destinations';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview, PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyCarousel /** Generate props during build */ },
    { class: DsyCarouselItem /** Generate props during build */ },
  ],
  previews: [CarouselExample],
  inlinePreviews: [
    { title: 'Featured destinations', component: FeaturedDestinations, showTypescript: true },
    { title: 'Day trip cards', component: DayTripRail },
  ],
};
