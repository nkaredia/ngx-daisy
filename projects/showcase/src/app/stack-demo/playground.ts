import { DsyStack } from '@ngx-daisy/cdk/stack';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { StackExample } from './example/stack-example';
import { TravelDocumentsExample } from './example/travel-documents-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyStack /** Generate props during build */ }],
  previews: [StackExample],
  inlinePreviews: [
    { title: 'Travel documents', component: TravelDocumentsExample, showTypescript: true },
  ],
};
