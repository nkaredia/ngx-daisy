import { DsyDiff } from '@ngx-daisy/native/diff';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeDiffPreview } from './example/example';
import { NativeDiffLabelExample } from './example/label-comparison';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyDiff /** Generate props during build */ }],
  previews: [NativeDiffPreview],
  inlinePreviews: [{ title: 'Print label variants', component: NativeDiffLabelExample }],
};
