import { DsyTabs } from '@ngx-daisy/native/tabs';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeTabsPreview } from './example/example';
import { NativeTabsVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Account settings', variant: 'box', selectedValue: 'profile' }],
  components: [{ class: DsyTabs /** Generate props during build */ }],
  previews: [NativeTabsPreview],
  inlinePreviews: [{ title: 'Index-based tabs', component: NativeTabsVariations }],
};
