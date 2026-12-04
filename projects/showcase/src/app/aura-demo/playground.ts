import { DsyAura } from '@ngx-daisy/cdk/aura';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { AuraExample } from './example/aura-example';
import { FeaturedWorkshop } from './example/featured-workshop';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyAura /** Generate props during build */ }],
  previews: [AuraExample],
  inlinePreviews: [
    { title: 'Featured workshop', component: FeaturedWorkshop, showTypescript: true },
  ],
};
