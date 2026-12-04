import { DsyRadialProgress } from '@ngx-daisy/cdk/radial-progress';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { RadialProgressExample } from './example/radial-progress-example';

import { CourseProgress } from './example/course-progress';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyRadialProgress /** Generate props during build */ }],
  previews: [RadialProgressExample],
  inlinePreviews: [{ title: 'Course completion', component: CourseProgress, showTypescript: true }],
};
