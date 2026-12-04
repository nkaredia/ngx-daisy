import { DsyAccordion } from '@ngx-daisy/cdk/accordion';
import { DsyCollapse } from '@ngx-daisy/cdk/collapse';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { AccordionExample } from './example/accordion-example';
import { OrderHelp } from './example/order-help';
import { ReleaseChecklist } from './example/release-checklist';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview, PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyAccordion /** Generate props during build */ },
    { class: DsyCollapse /** Generate props during build */ },
  ],
  previews: [AccordionExample],
  inlinePreviews: [
    { title: 'Order help', component: OrderHelp, showTypescript: true },
    { title: 'Release checklist', component: ReleaseChecklist, showTypescript: true },
  ],
};
