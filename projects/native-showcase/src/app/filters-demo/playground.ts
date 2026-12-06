import { DsyFilter } from '@ngx-daisy/native/filter';
import { NativeFiltersPreview } from './example/example';
import { NativeReleaseFilterExample } from './example/release-filter-example';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Project status' }],
  components: [{ class: DsyFilter /** Generate props during build */ }],
  previews: [NativeFiltersPreview],
  inlinePreviews: [{ title: 'Release status form', component: NativeReleaseFilterExample }],
};
