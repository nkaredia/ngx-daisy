import { DsyMegamenu, DsyMegamenuItem } from '@ngx-daisy/cdk/megamenu';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { GuideMegamenu } from './example/guide-megamenu';
import { MegamenuExample } from './example/megamenu-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyMegamenu /** Generate props during build */ },
    { class: DsyMegamenuItem /** Generate props during build */ },
  ],
  previews: [MegamenuExample],
  inlinePreviews: [{ title: 'Component guide', component: GuideMegamenu, showTypescript: true }],
};
