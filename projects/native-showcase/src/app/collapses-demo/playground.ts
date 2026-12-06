import { DsyCollapse } from '@ngx-daisy/native/collapse';
import { NativeCollapsesPreview } from './example/example';
import { NativeReturnDetailsExample } from './example/return-details';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ title: 'Delivery instructions', indicator: 'arrow' }],
  components: [{ class: DsyCollapse /** Generate props during build */ }],
  previews: [NativeCollapsesPreview],
  inlinePreviews: [{ title: 'Separate disclosure button', component: NativeReturnDetailsExample }],
};
