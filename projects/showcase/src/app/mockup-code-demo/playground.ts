import { DsyMockupCode, DsyCodeLine } from '@ngx-daisy/cdk/mockup-code';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { MockupCodeExample } from './example/mockup-code-example';

import { BuildOutput } from './example/build-output';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyMockupCode /** Generate props during build */ },
    { class: DsyCodeLine /** Generate props during build */ },
  ],
  previews: [MockupCodeExample],
  inlinePreviews: [{ title: 'Build output', component: BuildOutput, showTypescript: true }],
};
