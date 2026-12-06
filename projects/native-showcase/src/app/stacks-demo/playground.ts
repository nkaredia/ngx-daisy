import { DsyStack } from '@ngx-daisy/native/stack';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeStacksPreview } from './example/example';
import { NativeStacksVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyStack /** Generate props during build */ }],
  previews: [NativeStacksPreview],
  inlinePreviews: [{ title: 'Proposal cover sheets', component: NativeStacksVariations }],
};
