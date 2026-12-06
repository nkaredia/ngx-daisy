import { DsyLabel } from '@ngx-daisy/native/label';
import { NativeLabelsPreview } from './example/example';
import { NativeLabelsVariations } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ decorative: true }],
  components: [{ class: DsyLabel /** Generate props during build */ }],
  previews: [NativeLabelsPreview],
  inlinePreviews: [
    { title: 'Visible label with a native field', component: NativeLabelsVariations },
  ],
};
