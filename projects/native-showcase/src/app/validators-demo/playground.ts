import { DsyValidatorHint } from '@ngx-daisy/native/validator';
import { NativeValidatorsPreview } from './example/example';
import { NativeValidatorsVariations } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ showHint: true }],
  components: [{ class: DsyValidatorHint /** Generate props during build */ }],
  previews: [NativeValidatorsPreview],
  inlinePreviews: [{ title: 'Required delivery note', component: NativeValidatorsVariations }],
};
