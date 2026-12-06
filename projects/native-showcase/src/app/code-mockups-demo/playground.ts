import { DsyMockupCode } from '@ngx-daisy/native/mockup-code';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeCodeMockupExample } from './example/example';
import { NativeCodeMockupVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyMockupCode /** Generate props during build */ }],
  previews: [NativeCodeMockupExample],
  inlinePreviews: [{ title: 'Command and output', component: NativeCodeMockupVariation }],
};
