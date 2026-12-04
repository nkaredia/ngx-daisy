import { DsyOtp } from '@ngx-daisy/cdk/otp';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { OtpExample } from './example/otp-example';

import { PickupCodeExample } from './example/pickup-code-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyOtp /** Generate props during build */ }],
  previews: [OtpExample],
  inlinePreviews: [
    { title: 'Pickup verification', component: PickupCodeExample, showTypescript: true },
  ],
};
