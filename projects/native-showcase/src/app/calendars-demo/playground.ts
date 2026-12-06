import { DsyCalendar } from '@ngx-daisy/native/calendar';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeCalendarsPreview } from './example/example';
import { NativeCalendarsVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [
    {
      value: '2026-12-15',
      minDate: '2026-12-01',
      maxDate: '2027-01-31',
      startAt: '2026-12-01',
      label: 'Studio visit',
      firstDayOfWeek: 1,
    },
  ],
  components: [{ class: DsyCalendar /** Generate props during build */ }],
  previews: [NativeCalendarsPreview],
  inlinePreviews: [{ title: 'An appointment window', component: NativeCalendarsVariations }],
};
