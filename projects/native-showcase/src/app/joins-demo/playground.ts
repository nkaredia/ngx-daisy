import { DsyJoin } from '@ngx-daisy/native/join';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeJoinsPreview } from './example/example';
import { NativeJoinsVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyJoin /** Generate props during build */ }],
  previews: [NativeJoinsPreview],
  inlinePreviews: [{ title: 'Vertical review actions', component: NativeJoinsVariations }],
};
