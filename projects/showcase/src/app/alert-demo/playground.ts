import { DsyAlert } from '@ngx-daisy/cdk/alert';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { AlertExample } from './example/alert-example';

import { PaymentAlert } from './example/payment-alert';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyAlert /** Generate props during build */ }],
  previews: [AlertExample],
  inlinePreviews: [{ title: 'Payment reminder', component: PaymentAlert, showTypescript: true }],
};
