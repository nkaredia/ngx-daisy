import { DsyTooltip } from '@ngx-daisy/cdk/tooltip';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { TooltipExample } from './example/tooltip-example';

import { DraftTip } from './example/draft-tip';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyTooltip /** Generate props during build */ }],
  previews: [TooltipExample],
  inlinePreviews: [{ title: 'Save draft hint', component: DraftTip, showTypescript: true }],
};
