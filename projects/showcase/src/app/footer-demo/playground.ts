import { DsyFooter, DsyFooterTitle } from '@ngx-daisy/cdk/footer';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { FooterExample } from './example/footer-example';
import { ResourceFooterExample } from './example/resource-footer-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyFooter /** Generate props during build */ },
    { class: DsyFooterTitle /** Generate props during build */ },
  ],
  previews: [FooterExample],
  inlinePreviews: [
    { title: 'Resource links', component: ResourceFooterExample, showTypescript: true },
  ],
};
