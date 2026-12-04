import { DsyHover3d } from '@ngx-daisy/cdk/hover-3d';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { Hover3DExample } from './example/hover-3d-example';
import { CoastalTrailGuide } from './example/coastal-trail-guide';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyHover3d /** Generate props during build */ }],
  previews: [Hover3DExample],
  inlinePreviews: [
    { title: 'Featured trail guide', component: CoastalTrailGuide, showTypescript: true },
  ],
};
