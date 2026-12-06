import { DsyOtp } from '@ngx-daisy/native/otp';
import { NativeOtpPreview } from './example/example';
import { NativePickupCodeExample } from './example/pickup-code-example';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Verification code' }],
  components: [{ class: DsyOtp /** Generate props during build */ }],
  previews: [NativeOtpPreview],
  inlinePreviews: [{ title: 'Pickup code', component: NativePickupCodeExample }],
};
