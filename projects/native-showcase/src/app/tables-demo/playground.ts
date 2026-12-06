import { DsyTable } from '@ngx-daisy/native/table';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeTablePreview } from './example/example';
import { NativeCompactTableExample } from './example/compact-table';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ zebra: true }],
  components: [{ class: DsyTable /** Generate props during build */ }],
  previews: [NativeTablePreview],
  inlinePreviews: [{ title: 'Compact stock table', component: NativeCompactTableExample }],
};
