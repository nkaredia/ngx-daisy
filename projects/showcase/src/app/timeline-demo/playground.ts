import { DsyTimeline } from '@ngx-daisy/cdk/timeline';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { DeliveryHistory } from './example/delivery-history';
import { TimelineExample } from './example/timeline-example';

export const playground: Playground & { readonly inlinePreviews: [PlaygroundInlinePreview] } = {
  components: [{ class: DsyTimeline /** Generate props during build */ }],
  previews: [TimelineExample],
  inlinePreviews: [{ title: 'Delivery history', component: DeliveryHistory, showTypescript: true }],
};
