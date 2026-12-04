import { DsyInput } from '@ngx-daisy/cdk/input';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { InputExample } from './example/input-example';

import { DisplayNameInput } from './example/display-name';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyInput /** Generate props during build */ }],
  previews: [InputExample],
  inlinePreviews: [{ title: 'Display name', component: DisplayNameInput, showTypescript: true }],
};
