import { DsyDock } from '@ngx-daisy/native/dock';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeDockPreview } from './example/example';
import { NativeDockVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyDock /** Generate props during build */ }],
  initialValues: [{ label: 'Workspace destinations' }],
  previews: [NativeDockPreview],
  inlinePreviews: [{ title: 'Two destinations', component: NativeDockVariation }],
};
