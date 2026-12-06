import { DsyDrawer } from '@ngx-daisy/native/drawer';
import { NativeDrawersPreview } from './example/example';
import { NativeSideDrawerExample } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyDrawer /** Generate props during build */ }],
  previews: [NativeDrawersPreview],
  inlinePreviews: [{ title: 'Persistent report navigation', component: NativeSideDrawerExample }],
};
