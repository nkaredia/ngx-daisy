import { DsyMegamenu } from '@ngx-daisy/native/megamenu';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeMegamenuPreview } from './example/example';
import { NativeMegamenuVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyMegamenu /** Generate props during build */ }],
  initialValues: [{ size: 'sm', label: 'Workspace menu' }],
  previews: [NativeMegamenuPreview],
  inlinePreviews: [{ title: 'Vertical help menu', component: NativeMegamenuVariation }],
};
