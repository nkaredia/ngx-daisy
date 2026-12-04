import { DsyLoader } from '@ngx-daisy/cdk/loader';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { LoaderExample } from './example/loader-example';

import { InventoryRefresh } from './example/inventory-refresh';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyLoader /** Generate props during build */ }],
  previews: [LoaderExample],
  inlinePreviews: [
    { title: 'Inventory refresh', component: InventoryRefresh, showTypescript: true },
  ],
};
