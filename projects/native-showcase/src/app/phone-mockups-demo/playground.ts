import { DsyMockupPhone } from '@ngx-daisy/native/mockup-phone';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativePhoneMockupExample } from './example/example';
import { NativePhoneMockupVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyMockupPhone /** Generate props during build */ }],
  previews: [NativePhoneMockupExample],
  inlinePreviews: [{ title: 'Account card preview', component: NativePhoneMockupVariation }],
};
