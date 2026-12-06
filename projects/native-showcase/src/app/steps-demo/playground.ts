import { DsySteps } from '@ngx-daisy/native/steps';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeStepsPreview } from './example/example';
import { NativeStepsVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Workspace enrollment', linear: true }],
  components: [{ class: DsySteps /** Generate props during build */ }],
  previews: [NativeStepsPreview],
  inlinePreviews: [{ title: 'Shipment progress', component: NativeStepsVariations }],
};
