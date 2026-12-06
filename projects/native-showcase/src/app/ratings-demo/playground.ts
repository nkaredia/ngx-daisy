import { DsyRating } from '@ngx-daisy/native/rating';
import { NativeRatingsPreview } from './example/example';
import { NativeRatingsVariations } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ value: 4, allowClear: true, label: 'Workshop rating' }],
  components: [{ class: DsyRating /** Generate props during build */ }],
  previews: [NativeRatingsPreview],
  inlinePreviews: [{ title: 'Read-only and heart ratings', component: NativeRatingsVariations }],
};
