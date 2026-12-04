import { DsyTable, DsyTableRow } from '@ngx-daisy/cdk/table';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ReleaseReviewTable } from './example/release-checklist';
import { TableExample } from './example/table-example';
export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyTable /** Generate props during build */ },
    { class: DsyTableRow /** Generate props during build */ },
  ],
  previews: [TableExample],
  inlinePreviews: [
    { title: 'Release review', component: ReleaseReviewTable, showTypescript: true },
  ],
};
