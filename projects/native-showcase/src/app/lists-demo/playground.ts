import { DsyListRow } from '@ngx-daisy/native/list';
import { NativeListsPreview } from './example/example';
import { NativeDeliveriesListExample } from './example/variations';
import type { NativePlaygroundConfig } from '../playground/types';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyListRow /** Generate props during build */ }],
  previews: [NativeListsPreview],
  inlinePreviews: [{ title: 'Shipments and their status', component: NativeDeliveriesListExample }],
};
