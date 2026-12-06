import { DsyStatus } from '@ngx-daisy/native/status';
import { NativeStatusesPreview } from './example/example';
import { NativeIncidentStatusExample } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyStatus /** Generate props during build */ }],
  previews: [NativeStatusesPreview],
  inlinePreviews: [
    { title: 'An incident with visible status text', component: NativeIncidentStatusExample },
  ],
};
