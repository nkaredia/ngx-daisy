import { DsyFab } from '@ngx-daisy/cdk/fab';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { FabExample } from './example/fab-example';
import { CreateActionsExample } from './example/create-actions-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyFab /** Generate props during build */ }],
  previews: [FabExample],
  inlinePreviews: [
    { title: 'Workspace speed dial', component: CreateActionsExample, showTypescript: true },
  ],
};
