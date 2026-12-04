import { DsyTextarea } from '@ngx-daisy/cdk/textarea';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { TextareaExample } from './example/textarea-example';

import { DeliveryNotes } from './example/delivery-notes';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyTextarea /** Generate props during build */ }],
  previews: [TextareaExample],
  inlinePreviews: [
    { title: 'Delivery instructions', component: DeliveryNotes, showTypescript: true },
  ],
};
