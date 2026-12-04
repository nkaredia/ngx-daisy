import { DsyMockupBrowser, DsyBrowserToolbar } from '@ngx-daisy/cdk/mockup-browser';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { MockupBrowserExample } from './example/mockup-browser-example';

import { ReportsPreview } from './example/reports-preview';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyMockupBrowser /** Generate props during build */ },
    { class: DsyBrowserToolbar /** Generate props during build */ },
  ],
  previews: [MockupBrowserExample],
  inlinePreviews: [{ title: 'Weekly report', component: ReportsPreview, showTypescript: true }],
};
