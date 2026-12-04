import { DsyTextRotate } from '@ngx-daisy/cdk/text-rotate';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { TextRotateExample } from './example/text-rotate-example';
import { WeeklyFocus } from './example/weekly-focus';

export const playground: Playground & { readonly inlinePreviews: [PlaygroundInlinePreview] } = {
  components: [{ class: DsyTextRotate /** Generate props during build */ }],
  previews: [TextRotateExample],
  inlinePreviews: [{ title: 'Weekly focus', component: WeeklyFocus, showTypescript: true }],
};
