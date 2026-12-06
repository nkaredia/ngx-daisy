import { DsyCountdown } from '@ngx-daisy/native/countdown';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeCountdownsPreview } from './example/example';
import { NativeCountdownsVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ value: 9, digits: 2, size: 'lg' }],
  components: [{ class: DsyCountdown /** Generate props during build */ }],
  previews: [NativeCountdownsPreview],
  inlinePreviews: [{ title: 'Time remaining in a break', component: NativeCountdownsVariations }],
};
