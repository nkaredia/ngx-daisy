import { DsyCheckbox } from '@ngx-daisy/cdk/checkbox';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { ReleaseNotifications } from './example/release-notifications';
import { CheckboxExample } from './example/checkbox-example';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [{ class: DsyCheckbox /** Generate props during build */ }],
  previews: [CheckboxExample],
  inlinePreviews: [
    { title: 'Email notifications', component: ReleaseNotifications, showTypescript: true },
  ],
};
