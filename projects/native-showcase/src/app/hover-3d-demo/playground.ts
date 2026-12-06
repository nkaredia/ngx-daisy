import { DsyHover3d } from '@ngx-daisy/native/hover-3d';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeHover3dPreview } from './example/example';
import { NativeHover3dVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyHover3d /** Generate props during build */ }],
  previews: [NativeHover3dPreview],
  inlinePreviews: [{ title: 'A tilted membership card', component: NativeHover3dVariations }],
};
