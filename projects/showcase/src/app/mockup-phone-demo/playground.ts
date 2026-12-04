import { DsyMockupPhone } from '@ngx-daisy/cdk/mockup-phone';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { MockupPhoneExample } from './example/mockup-phone-example';

import { TransitPass } from './example/transit-pass';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyMockupPhone /** Generate props during build */ }],
  previews: [MockupPhoneExample],
  inlinePreviews: [{ title: 'Mobile transit pass', component: TransitPass, showTypescript: true }],
};
