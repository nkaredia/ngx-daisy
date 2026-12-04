import { DsyIcon } from '@ngx-daisy/cdk/icon';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { IconExample } from './example/icon-example';
import { SyncStatus } from './example/sync-status';
export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyIcon /** Generate props during build */ }],
  previews: [IconExample],
  inlinePreviews: [{ title: 'Sync status', component: SyncStatus, showTypescript: true }],
};
