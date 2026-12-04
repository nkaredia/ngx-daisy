import { DsyValidator } from '@ngx-daisy/cdk/validator';
import { DsyInput } from '@ngx-daisy/cdk/input';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ValidatorExample } from './example/validator-example';

import { WorkEmailValidationExample } from './example/work-email-validation-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyValidator /** Generate props during build */ },
    { class: DsyInput /** Generate props during build */ },
  ],
  previews: [ValidatorExample],
  inlinePreviews: [
    { title: 'Work email', component: WorkEmailValidationExample, showTypescript: true },
  ],
};
