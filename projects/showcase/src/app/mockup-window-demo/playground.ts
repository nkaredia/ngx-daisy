import { DsyMockupWindow } from '@ngx-daisy/cdk/mockup-window';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { MockupWindowExample } from './example/mockup-window-example';

import { WorkspaceName } from './example/workspace-name';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyMockupWindow /** Generate props during build */ }],
  previews: [MockupWindowExample],
  inlinePreviews: [{ title: 'Workspace settings', component: WorkspaceName, showTypescript: true }],
};
