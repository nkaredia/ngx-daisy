import { DsyFooter } from '@ngx-daisy/native/footer';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeFooterExample } from './example/example';
import { NativeFooterVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyFooter /** Generate props during build */ }],
  initialValues: [{ orientation: 'horizontal' }],
  previews: [NativeFooterExample],
  inlinePreviews: [{ title: 'Centered copyright', component: NativeFooterVariation }],
};
