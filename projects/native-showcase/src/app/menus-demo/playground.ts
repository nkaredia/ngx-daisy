import { DsyMenu } from '@ngx-daisy/native/menu';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeMenusPreview } from './example/example';
import { NativeMenusVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyMenu /** Generate props during build */ }],
  previews: [NativeMenusPreview],
  inlinePreviews: [{ title: 'A menu with a project submenu', component: NativeMenusVariations }],
};
