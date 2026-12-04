import { DsyToastOutlet } from '@ngx-daisy/cdk/toast';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ToastExample } from './example/toast-example';

import { DraftToast } from './example/draft-toast';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyToastOutlet /** Generate props during build */ }],
  previews: [ToastExample],
  inlinePreviews: [{ title: 'Draft saved', component: DraftToast, showTypescript: true }],
};
