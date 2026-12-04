import { DsyProgress } from '@ngx-daisy/cdk/progress';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ProgressExample } from './example/progress-example';

import { FileBatchProgress } from './example/file-batch-progress';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyProgress /** Generate props during build */ }],
  previews: [ProgressExample],
  inlinePreviews: [{ title: 'File upload', component: FileBatchProgress, showTypescript: true }],
};
