import { DsyCard } from '@ngx-daisy/cdk/card';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { CardExample } from './example/card-example';
import { TripChoices } from './example/trip-choices';
import { TripSummary } from './example/trip-summary';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview, PlaygroundInlinePreview];
} = {
  components: [{ class: DsyCard /** Generate props during build */ }],
  previews: [CardExample],
  inlinePreviews: [
    { title: 'Booking summary', component: TripSummary, showTypescript: true },
    { title: 'Destination cards', component: TripChoices, showTypescript: true },
  ],
};
