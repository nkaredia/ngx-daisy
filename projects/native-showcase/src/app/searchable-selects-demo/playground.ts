import { DsySearchableSelect } from '@ngx-daisy/native/searchable-select';
import { NativeSearchableSelectsPreview } from './example/example';
import { NativeTeamSearchableSelectExample } from './example/team-example';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Destination workspace', placeholder: 'Choose a workspace' }],
  components: [{ class: DsySearchableSelect /** Generate props during build */ }],
  previews: [NativeSearchableSelectsPreview],
  inlinePreviews: [
    { title: 'Choose a responsible team', component: NativeTeamSearchableSelectExample },
  ],
};
