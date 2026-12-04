import { DsyIndicator, DsyIndicatorItem } from '@ngx-daisy/cdk/indicator';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { IndicatorExample } from './example/indicator-example';
import { InboxIndicatorExample } from './example/inbox-indicator-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyIndicator /** Generate props during build */ },
    { class: DsyIndicatorItem /** Generate props during build */ },
  ],
  previews: [IndicatorExample],
  inlinePreviews: [{ title: 'Team inbox', component: InboxIndicatorExample, showTypescript: true }],
};
