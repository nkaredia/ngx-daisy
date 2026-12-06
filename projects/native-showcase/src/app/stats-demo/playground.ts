import { DsyStats } from '@ngx-daisy/native/stat';
import { NativeStatsPreview } from './example/example';
import { NativeAvailabilityStatExample } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyStats /** Generate props during build */ }],
  previews: [NativeStatsPreview],
  inlinePreviews: [
    { title: 'A single availability metric', component: NativeAvailabilityStatExample },
  ],
};
