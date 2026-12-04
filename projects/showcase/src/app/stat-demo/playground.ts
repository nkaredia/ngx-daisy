import { DsyStats } from '@ngx-daisy/cdk/stat';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { StatExample } from './example/stat-example';
import { ResponseTime } from './example/response-time';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyStats /** Generate props during build */ }],
  previews: [StatExample],
  inlinePreviews: [
    { title: 'Support response time', component: ResponseTime, showTypescript: true },
  ],
};
