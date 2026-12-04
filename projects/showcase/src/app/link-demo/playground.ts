import { DsyLink } from '@ngx-daisy/cdk/link';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { LinkExample } from './example/link-example';
import { LinkInContext } from './example/link-in-context';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyLink /** Generate props during build */ }],
  previews: [LinkExample],
  inlinePreviews: [{ title: 'Link in a sentence', component: LinkInContext, showTypescript: true }],
};
