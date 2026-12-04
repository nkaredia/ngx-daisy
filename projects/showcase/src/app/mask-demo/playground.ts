import { DsyMask } from '@ngx-daisy/cdk/mask';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { MaskExample } from './example/mask-example';
import { DestinationMaskExample } from './example/destination-mask-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyMask /** Generate props during build */ }],
  previews: [MaskExample],
  inlinePreviews: [
    { title: 'Destination thumbnail', component: DestinationMaskExample, showTypescript: true },
  ],
};
