import { DsyPagination } from '@ngx-daisy/native/pagination';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativePaginationPreview } from './example/example';
import { NativePaginationVariation } from './example/variations';

export const playground: NativePlaygroundConfig = {
  components: [{ class: DsyPagination /** Generate props during build */ }],
  initialValues: [{ length: 47, pageSize: 10, size: 'sm', label: 'Billing pages' }],
  previews: [NativePaginationPreview],
  inlinePreviews: [
    {
      title: 'First page of search results',
      component: NativePaginationVariation,
    },
  ],
};
