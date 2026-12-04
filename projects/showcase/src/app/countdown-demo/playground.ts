import { DsyCountdown } from '@ngx-daisy/cdk/countdown';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { CountdownExample } from './example/countdown-example';
import { WorkshopCountdown } from './example/workshop-countdown';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyCountdown /** Generate props during build */ }],
  previews: [CountdownExample],
  inlinePreviews: [{ title: 'Workshop start', component: WorkshopCountdown, showTypescript: true }],
};
