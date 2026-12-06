import { DsyDatepicker } from '@ngx-daisy/native/datepicker';
import { NativeDatepickersPreview } from './example/example';
import { NativeDatepickersVariations } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyDatepicker /** Generate props during build */ }],
  previews: [NativeDatepickersPreview],
  inlinePreviews: [
    {
      title: 'Datepicker with Signal Forms',
      component: NativeDatepickersVariations,
    },
  ],
};
