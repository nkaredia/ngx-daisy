import { DsyIndicator, DsyIndicatorItem } from '@ngx-daisy/native/indicator';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeIndicatorsPreview } from './example/example';
import { NativeIndicatorsVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [
    { class: DsyIndicator /** Generate props during build */ },
    { class: DsyIndicatorItem /** Generate props during build */ },
  ],
  previews: [NativeIndicatorsPreview],
  inlinePreviews: [{ title: 'Decorative activity dot', component: NativeIndicatorsVariations }],
};
