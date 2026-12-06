import { DsyRadialProgress } from '@ngx-daisy/native/radial-progress';
import { NativeRadialProgressPreview } from './example/example';
import { NativeRadialUploadExample } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ value: 72, color: 'primary', size: 'xl', label: 'Shipping report export' }],
  components: [{ class: DsyRadialProgress /** Generate props during build */ }],
  previews: [NativeRadialProgressPreview],
  inlinePreviews: [
    { title: 'Upload progress with a non-100 range', component: NativeRadialUploadExample },
  ],
};
