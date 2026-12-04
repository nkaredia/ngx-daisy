import { DsyFloatingLabel } from '@ngx-daisy/cdk/label';
import { DsyInput } from '@ngx-daisy/cdk/input';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { PortfolioLabel } from './example/portfolio-label';
import { LabelExample } from './example/label-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyFloatingLabel /** Generate props during build */ },
    { class: DsyInput /** Generate props during build */ },
  ],
  previews: [LabelExample],
  inlinePreviews: [{ title: 'Portfolio link', component: PortfolioLabel, showTypescript: true }],
};
