import { DsyToggle } from '@ngx-daisy/cdk/toggle';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ToggleExample } from './example/toggle-example';

import { DeliveryUpdatesExample } from './example/delivery-updates-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyToggle /** Generate props during build */ }],
  previews: [ToggleExample],
  inlinePreviews: [
    { title: 'Delivery updates', component: DeliveryUpdatesExample, showTypescript: true },
  ],
};
