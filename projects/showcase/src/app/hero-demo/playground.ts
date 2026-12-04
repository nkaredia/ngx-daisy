import { DsyHero, DsyHeroContent, DsyHeroOverlay } from '@ngx-daisy/cdk/hero';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { HeroExample } from './example/hero-example';

import { CoastalEscapeHero } from './example/coastal-escape';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyHero /** Generate props during build */ },
    { class: DsyHeroContent /** Generate props during build */ },
    { class: DsyHeroOverlay /** Generate props during build */ },
  ],
  previews: [HeroExample],
  inlinePreviews: [{ title: 'Trip planning', component: CoastalEscapeHero, showTypescript: true }],
};
