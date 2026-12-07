import { DsyModal } from '@ngx-daisy/native/modal';
import { NativeModalsPreview } from './example/example';
import { NativeModalInputsExample } from './example/modal-inputs';
import { NativeModalVariations } from './example/modal-variations';
import type { NativePlaygroundConfig } from '../playground/types';
export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Create project' }],
  components: [{ class: DsyModal /** Generate props during build */ }],
  inlinePreviews: [
    { title: 'Plan a project', component: NativeModalInputsExample },
    { title: 'Common variations', component: NativeModalVariations },
  ],
  previews: [NativeModalsPreview],
};
