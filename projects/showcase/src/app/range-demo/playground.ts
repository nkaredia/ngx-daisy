import { DsyRange } from '@ngx-daisy/cdk/range';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { RangeExample } from './example/range-example';

import { NotificationVolumeExample } from './example/notification-volume-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyRange /** Generate props during build */ }],
  previews: [RangeExample],
  inlinePreviews: [
    { title: 'Notification volume', component: NotificationVolumeExample, showTypescript: true },
  ],
};
