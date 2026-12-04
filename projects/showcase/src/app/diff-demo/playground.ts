import { DsyDiff } from '@ngx-daisy/cdk/diff';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { DiffExample } from './example/diff-example';
import { IllustrationTreatment } from './example/illustration-treatment';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyDiff /** Generate props during build */ }],
  previews: [DiffExample],
  inlinePreviews: [
    { title: 'Illustration treatments', component: IllustrationTreatment, showTypescript: true },
  ],
};
