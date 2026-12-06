import { DsyNavbar } from '@ngx-daisy/native/navbar';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeNavbarPreview } from './example/example';
import { NativeNavbarVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyNavbar /** Generate props during build */ }],
  initialValues: [{ label: 'Project navigation' }],
  previews: [NativeNavbarPreview],
  inlinePreviews: [{ title: 'Branded navigation', component: NativeNavbarVariation }],
};
