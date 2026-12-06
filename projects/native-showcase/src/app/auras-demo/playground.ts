import { DsyAura } from '@ngx-daisy/native/aura';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeAurasPreview } from './example/example';
import { NativeAurasVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ preset: 'holo', glow: true }],
  components: [{ class: DsyAura /** Generate props during build */ }],
  previews: [NativeAurasPreview],
  inlinePreviews: [{ title: 'Highlight a saved milestone', component: NativeAurasVariations }],
};
