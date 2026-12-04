import { DsyBreadcrumbs } from '@ngx-daisy/cdk/breadcrumbs';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { BreadcrumbsExample } from './example/breadcrumbs-example';
import { ShowcaseTrail } from './example/showcase-trail';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyBreadcrumbs /** Generate props during build */ }],
  previews: [BreadcrumbsExample],
  inlinePreviews: [{ title: 'Component location', component: ShowcaseTrail, showTypescript: true }],
};
