import { DsyDrawer, DsyDrawerContainer, DsyDrawerContent } from '@ngx-daisy/cdk/drawer';
import type { Playground, PlaygroundInlinePreview } from '../playground/playground.types';
import { DrawerExample } from './example/drawer-example';

import { ProjectFiltersDrawer } from './example/project-filters';

export const playground: Playground & {
  readonly inlinePreviews: readonly [PlaygroundInlinePreview];
} = {
  components: [
    { class: DsyDrawer /** Generate props during build */ },
    { class: DsyDrawerContainer /** Generate props during build */ },
    { class: DsyDrawerContent /** Generate props during build */ },
  ],
  previews: [DrawerExample],
  inlinePreviews: [
    { title: 'Project filters', component: ProjectFiltersDrawer, showTypescript: true },
  ],
};
