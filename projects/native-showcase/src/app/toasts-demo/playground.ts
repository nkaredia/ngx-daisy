import { DsyToast } from '@ngx-daisy/native/toast';
import { NativeToastsPreview } from './example/example';
import { NativeTimedToastExample } from './example/timed-example';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ horizontal: 'end', vertical: 'bottom', maxHeight: 180 }],
  components: [{ class: DsyToast /** Generate props during build */ }],
  previews: [NativeToastsPreview],
  inlinePreviews: [
    { title: 'Timed sync confirmation', component: NativeTimedToastExample, showTypescript: true },
  ],
};
