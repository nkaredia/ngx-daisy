import { DsyTooltip } from '@ngx-daisy/native/tooltip';
import { NativeBillingTooltipExample } from './example/billing-example';
import { NativeTooltipsPreview } from './example/example';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [
    { text: 'Receipts are sent to the billing email on file.', position: 'top', align: 'end' },
  ],
  components: [{ class: DsyTooltip /** Generate props during build */ }],
  previews: [NativeTooltipsPreview],
  inlinePreviews: [
    { title: 'Billing help', component: NativeBillingTooltipExample, showTypescript: true },
  ],
};
