import { DsySelect } from '@ngx-daisy/cdk/select';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { SelectExample } from './example/select-example';

import { ExportFormatExample } from './example/export-format-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsySelect /** Generate props during build */ }],
  previews: [SelectExample],
  inlinePreviews: [
    { title: 'Export format', component: ExportFormatExample, showTypescript: true },
  ],
};
