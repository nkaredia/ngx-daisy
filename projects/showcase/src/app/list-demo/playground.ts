import { DsyList } from '@ngx-daisy/cdk/list';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ListExample } from './example/list-example';
import { ReleaseQueue } from './example/release-queue';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyList /** Generate props during build */ }],
  previews: [ListExample],
  inlinePreviews: [
    { title: 'Release review queue', component: ReleaseQueue, showTypescript: true },
  ],
};
