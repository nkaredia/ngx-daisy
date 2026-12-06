import { DsyTimeline, DsyTimelineItem } from '@ngx-daisy/native/timeline';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeTimelinesPreview } from './example/example';
import { NativeTimelinesVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [
    { orientation: 'vertical' },
    { state: 'current', title: 'Preparing shipment', time: 'Dec 12 at 11:00 AM' },
  ],
  components: [
    { class: DsyTimeline /** Generate props during build */ },
    { class: DsyTimelineItem /** Generate props during build */ },
  ],
  previews: [NativeTimelinesPreview],
  inlinePreviews: [{ title: 'Review milestones', component: NativeTimelinesVariations }],
};
