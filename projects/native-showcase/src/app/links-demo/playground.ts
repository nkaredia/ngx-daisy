import { DsyLink } from '@ngx-daisy/native/link';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeLinksPreview } from './example/example';
import { NativeLinksVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ text: 'Open billing guide', color: 'primary' }],
  components: [{ class: DsyLink /** Generate props during build */ }],
  previews: [NativeLinksPreview],
  inlinePreviews: [{ title: 'Open system browser', component: NativeLinksVariations }],
};
