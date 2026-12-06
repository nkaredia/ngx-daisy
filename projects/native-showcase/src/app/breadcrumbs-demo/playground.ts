import { DsyBreadcrumbs } from '@ngx-daisy/native/breadcrumbs';
import type { NativePlaygroundConfig } from '../playground/types';
import { NativeBreadcrumbsPreview } from './example/example';
import { NativeBreadcrumbsVariations } from './example/variations';

export const playground: NativePlaygroundConfig = {
  initialValues: [{ label: 'Workspace trail' }],
  components: [{ class: DsyBreadcrumbs /** Generate props during build */ }],
  previews: [NativeBreadcrumbsPreview],
  inlinePreviews: [{ title: 'A library item trail', component: NativeBreadcrumbsVariations }],
};
