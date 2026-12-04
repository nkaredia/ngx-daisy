import { DsyFormField } from '@ngx-daisy/cdk/form-field';
import { DsyInput } from '@ngx-daisy/cdk/input';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { FormFieldExample } from './example/form-field-example';

import { WorkspaceNameField } from './example/workspace-name-field';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyFormField /** Generate props during build */ },
    { class: DsyInput /** Generate props during build */ },
  ],
  previews: [FormFieldExample],
  inlinePreviews: [
    { title: 'Required workspace name', component: WorkspaceNameField, showTypescript: true },
  ],
};
