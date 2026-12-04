import { DsyKbd } from '@ngx-daisy/cdk/kbd';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { KbdExample } from './example/kbd-example';
import { EditingKeys } from './example/editing-keys';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyKbd /** Generate props during build */ }],
  previews: [KbdExample],
  inlinePreviews: [{ title: 'Editor key reference', component: EditingKeys, showTypescript: true }],
};
