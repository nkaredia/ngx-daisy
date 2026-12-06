import { DsyAccordion } from '@ngx-daisy/native/accordion';
import { NativeAccordionsPreview } from './example/example';
import { NativeWarrantyFaqExample } from './example/warranty-faq';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyAccordion /** Generate props during build */ }],
  previews: [NativeAccordionsPreview],
  inlinePreviews: [
    { title: 'Keep more than one answer open', component: NativeWarrantyFaqExample },
  ],
};
