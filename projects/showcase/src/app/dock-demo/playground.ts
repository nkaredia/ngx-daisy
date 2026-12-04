import { DsyDock, DsyDockItem, DsyDockLabel } from '@ngx-daisy/cdk/dock';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { DockExample } from './example/dock-example';
import { DestinationDock } from './example/destination-dock';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyDock /** Generate props during build */ },
    { class: DsyDockItem /** Generate props during build */ },
    { class: DsyDockLabel /** Generate props during build */ },
  ],
  previews: [DockExample],
  inlinePreviews: [
    { title: 'Component shortcuts', component: DestinationDock, showTypescript: true },
  ],
};
