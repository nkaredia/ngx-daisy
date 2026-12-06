import { DsyMask } from '@ngx-daisy/native/mask';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeMaskExample } from './example/example';
import { NativeMaskVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyMask /** Generate props during build */ }],
  initialValues: [{}],
  previews: [NativeMaskExample],
  inlinePreviews: [{ title: 'Simple shapes', component: NativeMaskVariation }],
};
