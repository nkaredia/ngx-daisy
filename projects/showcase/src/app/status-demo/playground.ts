import { DsyStatus } from '@ngx-daisy/cdk/status';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ServiceStatusList } from './example/service-status-list';
import { StatusExample } from './example/status-example';

export const playground: Playground & { readonly inlinePreviews: [PlaygroundInlinePreview] } = {
  components: [{ class: DsyStatus /** Generate props during build */ }],
  previews: [StatusExample],
  inlinePreviews: [
    { title: 'Service availability', component: ServiceStatusList, showTypescript: true },
  ],
};
