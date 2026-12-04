import { DsyHoverGallery } from '@ngx-daisy/cdk/hover-gallery';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { HoverGalleryExample } from './example/hover-gallery-example';
import { TrailViews } from './example/trail-views';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyHoverGallery /** Generate props during build */ }],
  previews: [HoverGalleryExample],
  inlinePreviews: [{ title: 'Trail guide preview', component: TrailViews, showTypescript: true }],
};
