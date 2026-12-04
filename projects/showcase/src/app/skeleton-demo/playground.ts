import { DsySkeleton } from '@ngx-daisy/cdk/skeleton';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { SkeletonExample } from './example/skeleton-example';

import { AccountSummaryPlaceholder } from './example/account-summary-placeholder';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsySkeleton /** Generate props during build */ }],
  previews: [SkeletonExample],
  inlinePreviews: [
    { title: 'Account summary', component: AccountSummaryPlaceholder, showTypescript: true },
  ],
};
