import { DsySearchableSelect } from '@ngx-daisy/cdk/searchable-select';
import type { Playground } from '../playground/playground.types';
import { SearchableSelectExample } from './example/searchable-select-example';
import { WorkspaceAssignmentExample } from './example/workspace-assignment-example';

export const playground: Playground = {
  components: [{ class: DsySearchableSelect /** Generate props during build */ }],
  previews: [SearchableSelectExample],
  inlinePreviews: [
    { title: 'Request assignment', component: WorkspaceAssignmentExample, showTypescript: true },
  ],
};
