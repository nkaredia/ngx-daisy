import { DsyDivider } from '@ngx-daisy/cdk/divider';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { DividerExample } from './example/divider-example';
import { OrderSummaryExample } from './example/order-summary-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyDivider /** Generate props during build */ }],
  previews: [DividerExample],
  inlinePreviews: [
    { title: 'Order summary', component: OrderSummaryExample, showTypescript: true },
  ],
};
