import { DsyFilter } from '@ngx-daisy/cdk/filter';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ReleaseStatusFilter } from './example/release-status-filter';
import { FilterExample } from './example/filter-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyFilter /** Generate props during build */ }],
  previews: [FilterExample],
  inlinePreviews: [
    { title: 'Release notes by status', component: ReleaseStatusFilter, showTypescript: true },
  ],
};
