import { DsyHero } from '@ngx-daisy/native/hero';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeHeroExample } from './example/example';
import { NativeHeroVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyHero /** Generate props during build */ }],
  initialValues: [{}],
  previews: [NativeHeroExample],
  inlinePreviews: [{ title: 'Text-first announcement', component: NativeHeroVariation }],
};
