import { DsyRating } from '@ngx-daisy/cdk/rating';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { RatingExample } from './example/rating-example';

import { WorkshopRatingExample } from './example/workshop-rating-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyRating /** Generate props during build */ }],
  previews: [RatingExample],
  inlinePreviews: [
    { title: 'Workshop feedback', component: WorkshopRatingExample, showTypescript: true },
  ],
};
