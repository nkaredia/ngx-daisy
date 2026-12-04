import { DsyThemeController } from '@ngx-daisy/cdk/theme-controller';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ThemeControllerExample } from './example/theme-controller-example';
import { ThemeChoiceExample } from './example/theme-choice-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyThemeController /** Generate props during build */ }],
  previews: [ThemeControllerExample],
  inlinePreviews: [
    { title: 'Reading appearance', component: ThemeChoiceExample, showTypescript: true },
  ],
};
