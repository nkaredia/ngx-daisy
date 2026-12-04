import { DsyFieldset } from '@ngx-daisy/cdk/fieldset';
import { DsyInput } from '@ngx-daisy/cdk/input';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { DeliveryAddress } from './example/delivery-address';
import { FieldsetExample } from './example/fieldset-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyFieldset /** Generate props during build */ },
    { class: DsyInput /** Generate props during build */ },
  ],
  previews: [FieldsetExample],
  inlinePreviews: [{ title: 'Delivery address', component: DeliveryAddress, showTypescript: true }],
};
