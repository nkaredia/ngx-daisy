import { DsyCollapse } from '@ngx-daisy/cdk/collapse';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { CollapseExample } from './example/collapse-example';
import { PickupInstructions } from './example/pickup-instructions';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyCollapse /** Generate props during build */ }],
  previews: [CollapseExample],
  inlinePreviews: [
    { title: 'Pickup instructions', component: PickupInstructions, showTypescript: true },
  ],
};
