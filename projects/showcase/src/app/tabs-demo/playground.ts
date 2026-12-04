import { NamedTabsExample } from './example/named-tabs-example';
import { DsyTabs, DsyTab, DsyTabPanel } from '@ngx-daisy/cdk/tabs';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { OrderServiceTabs } from './example/order-service-tabs';
import { TabsExample } from './example/tabs-example';

export const playground: Playground & {
  readonly inlinePreviews: [PlaygroundInlinePreview, PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyTabs /** Generate props during build */ },
    { class: DsyTab /** Generate props during build */ },
    { class: DsyTabPanel /** Generate props during build */ },
  ],
  previews: [TabsExample],
  inlinePreviews: [
    { title: 'Order support', component: OrderServiceTabs, showTypescript: true },
    { title: 'Selection by value', component: NamedTabsExample, showTypescript: true },
  ],
};
