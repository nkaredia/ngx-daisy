import { DsyRadioGroup } from '@ngx-daisy/cdk/radio';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { RadioExample } from './example/radio-example';

import { ShippingSpeedExample } from './example/shipping-speed-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyRadioGroup /** Generate props during build */ }],
  previews: [RadioExample],
  inlinePreviews: [
    { title: 'Shipping speed', component: ShippingSpeedExample, showTypescript: true },
  ],
};
