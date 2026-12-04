import { DsyBadge } from '@ngx-daisy/cdk/badge';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { BadgeExample } from './example/badge-example';
import { ReleaseApprovals } from './example/release-approvals';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyBadge /** Generate props during build */ }],
  previews: [BadgeExample],
  inlinePreviews: [
    { title: 'Release approvals', component: ReleaseApprovals, showTypescript: true },
  ],
};
