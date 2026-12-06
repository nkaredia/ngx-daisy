import { DsyTextRotate } from '@ngx-daisy/native/text-rotate';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeTextRotatePreview } from './example/example';
import { NativeTextRotateVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyTextRotate /** Generate props during build */ }],
  previews: [NativeTextRotatePreview],
  inlinePreviews: [{ title: 'A review headline', component: NativeTextRotateVariations }],
};
