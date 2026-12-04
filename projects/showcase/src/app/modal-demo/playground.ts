import { DsyModal } from '@ngx-daisy/cdk/modal';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ComponentDialogExample } from './example/component-dialog-example';
import { ModalExample } from './example/modal-example';
import { ArchiveDraftExample } from './example/archive-draft-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview, PlaygroundInlinePreview];
} = {
  components: [{ class: DsyModal /** Generate props during build */ }],
  previews: [ModalExample],
  inlinePreviews: [
    { title: 'Archive confirmation', component: ArchiveDraftExample, showTypescript: true },
    {
      title: 'Open a component from code',
      component: ComponentDialogExample,
      showTypescript: true,
    },
  ],
};
