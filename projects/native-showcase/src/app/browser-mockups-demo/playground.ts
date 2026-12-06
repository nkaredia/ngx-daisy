import { DsyMockupBrowser } from '@ngx-daisy/native/mockup-browser';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeBrowserMockupExample } from './example/example';
import { NativeBrowserMockupVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyMockupBrowser /** Generate props during build */ }],
  previews: [NativeBrowserMockupExample],
  inlinePreviews: [{ title: 'Status page preview', component: NativeBrowserMockupVariation }],
};
