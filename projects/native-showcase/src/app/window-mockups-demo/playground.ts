import { DsyMockupWindow } from '@ngx-daisy/native/mockup-window';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeWindowMockupExample } from './example/example';
import { NativeWindowMockupVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyMockupWindow /** Generate props during build */ }],
  previews: [NativeWindowMockupExample],
  inlinePreviews: [{ title: 'Read-only view', component: NativeWindowMockupVariation }],
};
